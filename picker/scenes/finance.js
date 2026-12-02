/*
 * Preview scene «finance»: a small business's money, as a dashboard that works (owner's request, 2026-11-30: five
 * examples per project type, «an experience close to 100%»). Browser: window.Hawiya.scenes.finance.
 *
 * A design studio's finances over six months (June to November 2026), drawn from one list of transactions, so every
 * figure agrees with every other one:
 *   - A dark side menu with the accounts and their balances (all, current, savings, company card): picking one
 *     changes the balance, the cards, the charts, the transactions and the reports. It folds to its icons, and is a
 *     drawer on a narrow preview.
 *   - The header: a search that jumps to the transactions, the month picker (keys and a month menu), the alerts and
 *     the account menu.
 *   - Overview: the balance with its trend line, four soft cards, income against expenses (grouped bars that say
 *     their values under the pointer and the keyboard, a legend that hides a series, a click picks the month), the
 *     net cash flow with three forecast months drawn dashed, expenses by category (a ring whose centre follows the
 *     pointer and the chosen category), budgets, upcoming bills («pay» books the payment and moves the balance, with
 *     undo) and the latest transactions.
 *   - Transactions: search, type, category and date filters, sortable columns, a category to pick in each row, ticks
 *     with a bulk bar (move to a category, export, delete with undo), paging; rows turn into cards on a narrow
 *     preview; a row opens its details in a side panel (a receipt, or one to attach, and notes). A dialog adds a
 *     transaction (checked fields, a recurring switch that adds a bill).
 *   - Budgets: per category, with near and over warnings, edited in place (a checked number); a savings goal ring.
 *   - Invoices: status tabs with counts, send and mark paid (the payment reaches the current account), an invoice
 *     document in a side panel, a new invoice dialog whose lines add up with VAT 15%.
 *   - Reports: two periods side by side, with the changes, and the fiscal year to date.
 *   - Settings: business details (a checked VAT number), display currency, the fiscal year's first month, alerts.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM (charts are SVG made with
 * createElementNS), logical properties, only the identity's CSS variables. Numbers use ctx.num. The state holds
 * indexes, ids, booleans and what the user typed, never language text.
 *
 * Charts (add-ons batch 4): the series and the eight expense categories take the identity's chart colors in order
 * (--color-chart-1 … 8), the bars, lines, area, grid and value labels follow its chart and number style
 * (ctx.chart.style, ctx.chartPath, the --chart-* variables), the four headline numbers are its number cards (ctx.kpi)
 * and every change is ctx.delta (expenses that fall are good news); axis numbers are ctx.compact.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var YEAR = 2026;
  var FIRST = 5; // the first month shown is June (0 = January)
  var DAYS = [30, 31, 31, 30, 31, 30, 31]; // June … December
  var NOW = 5; // November is the current month; today is its 30th
  var TODAY = 30;
  var VAT = 0.15;
  var PER_PAGE = 8;
  var ACCOUNTS = ['all', 'current', 'savings', 'card'];
  var START = { current: 148300, savings: 210000, card: -6200 };
  var CARD_LIMIT = 25000;
  var GOAL = 300000;
  var EXP = ['payroll', 'rent', 'marketing', 'supplies', 'travel', 'utilities', 'software', 'other'];
  var INC = ['sales', 'services', 'returns'];
  var BUDGETS = {
    payroll: 31500,
    rent: 9500,
    marketing: 6000,
    supplies: 4500,
    travel: 3000,
    utilities: 2000,
    software: 1500,
    other: 1000
  };
  var RATES = [1, 3.75, 1.021]; // riyals for one unit of the display currency (SAR, USD, AED)
  var PRICES = [12000, 3500, 1800, 4500, 2200]; // the studio's services, before VAT
  var NICE = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

  // Six months of the studio's money, made the same way every time: [June … November].
  var SALES = [52000, 58500, 49800, 63200, 61400, 68900];
  var SERVICES = [6400, 5200, 7100, 6800, 5900, 8300];
  var RETURNS = [610, 640, 655, 690, 720, 760];
  var SUPPLIES = [3400, 2900, 4100, 3650, 3800, 4250];
  var POWER = [1850, 2100, 2300, 2050, 1700, 1480];
  var TELECOM = [690, 690, 690, 690, 690, 0]; // November's is still to pay (an upcoming bill, overdue)
  var ADS = [4200, 3800, 5600, 4900, 6100, 7350];
  var SOFTWARE = [1290, 1290, 1340, 1340, 1340, 1415];
  var TRAVEL = [800, 2400, 0, 1650, 3100, 2280];
  var OTHER = [600, 450, 980, 520, 760, 690];

  function round50(n) {
    return Math.round(n / 50) * 50;
  }

  // Every transaction: { id, m (0 = June), d, type, cat, acct, to (transfers), amount, p (payee key) | c (client) }.
  var BASE = (function () {
    var list = [];
    var id = 1;
    function add(m, d, type, cat, acct, amount, who, extra) {
      if (!amount) return;
      var t = { id: id++, m: m, d: d, type: type, cat: cat, acct: acct, amount: amount };
      if (typeof who === 'number') t.c = who;
      else t.p = who;
      if (extra)
        Object.keys(extra).forEach(function (k) {
          t[k] = extra[k];
        });
      list.push(t);
    }
    var cardBefore = 6200;
    for (var m = 0; m < 6; m++) {
      var s1 = round50(SALES[m] * 0.45);
      var s2 = round50(SALES[m] * 0.33);
      add(m, 1, 'expense', 'rent', 'current', 9500, 'rent', { recurring: true });
      add(m, 3, 'expense', 'marketing', 'card', round50(ADS[m] * 0.55), 'social', { receipt: true });
      add(m, 4, 'expense', 'utilities', 'current', POWER[m], 'power', { receipt: true, recurring: true });
      add(m, 6, 'income', 'sales', 'current', s1, m % 5);
      add(m, 6, 'expense', 'software', 'card', SOFTWARE[m] - 340, 'design', { recurring: true });
      add(m, 9, 'expense', 'supplies', 'current', round50(SUPPLIES[m] * 0.6), 'supplies0', { receipt: true });
      add(m, 10, 'transfer', 'transfer', 'current', cardBefore, 'cardPay', { to: 'card' });
      add(m, 12, 'expense', 'software', 'card', 340, 'books', { recurring: true });
      add(m, 13, 'expense', 'travel', 'card', TRAVEL[m], 'flight', { receipt: true });
      add(m, 15, 'income', 'sales', 'current', s2, (m + 1) % 5);
      add(m, 17, 'expense', 'marketing', 'card', ADS[m] - round50(ADS[m] * 0.55), 'searchAds');
      add(m, 19, 'income', 'services', 'current', SERVICES[m], (m + 3) % 5);
      add(m, 20, 'expense', 'other', 'current', OTHER[m], 'hosting', { receipt: true });
      add(m, 22, 'expense', 'supplies', 'current', SUPPLIES[m] - round50(SUPPLIES[m] * 0.6), 'supplies1');
      add(m, 24, 'income', 'sales', 'current', SALES[m] - s1 - s2, (m + 2) % 5);
      add(m, 26, 'expense', 'utilities', 'current', TELECOM[m], 'telecom', { recurring: true });
      add(m, 27, 'expense', 'payroll', 'current', 31500, 'payroll', { recurring: true });
      add(m, 28, 'transfer', 'transfer', 'current', 5000, 'toSavings', { to: 'savings', recurring: true });
      add(m, DAYS[m], 'income', 'returns', 'savings', RETURNS[m], 'profit');
      cardBefore = ADS[m] + SOFTWARE[m] + TRAVEL[m];
    }
    return list;
  })();

  // Bills still to pay: [payee key, amount, account, category, month (6 = December), day].
  var BILLS = [
    ['telecom', 690, 'current', 'utilities', 5, 28],
    ['rent', 9500, 'current', 'rent', 6, 1],
    ['power', 1240, 'current', 'utilities', 6, 4],
    ['design', 1415, 'card', 'software', 6, 6],
    ['insurance', 3850, 'current', 'other', 6, 12]
  ];

  // Invoices: [number, client, issued [month, day], due [month, day], lines [[service, quantity]], status].
  var INVOICES = [
    [
      1048,
      3,
      [5, 29],
      [6, 29],
      [
        [1, 1],
        [4, 2]
      ],
      'draft'
    ],
    [1047, 1, [5, 25], [6, 10], [[0, 1]], 'sent'],
    [
      1046,
      2,
      [5, 20],
      [6, 5],
      [
        [3, 1],
        [1, 1]
      ],
      'sent'
    ],
    [1045, 0, [4, 21], [5, 20], [[2, 3]], 'overdue'],
    [
      1044,
      4,
      [4, 30],
      [5, 14],
      [
        [0, 1],
        [4, 1]
      ],
      'paid'
    ],
    [1043, 3, [4, 16], [5, 15], [[1, 2]], 'overdue'],
    [1042, 1, [4, 5], [4, 20], [[3, 2]], 'paid'],
    [
      1041,
      2,
      [3, 28],
      [4, 13],
      [
        [2, 2],
        [1, 1]
      ],
      'paid'
    ],
    [1040, 0, [3, 14], [3, 29], [[0, 1]], 'paid']
  ];
  var ISTATUS = ['all', 'draft', 'sent', 'paid', 'overdue'];

  var TEXT = {
    ar: {
      money: '{n} {c}',
      cur: ['ر.س', 'دولار', 'د.إ'],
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
      short: [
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
      business: 'استوديو تصميم وتسويق',
      me: ['نورة الشمري', 'المديرة المالية', 'ن', 'noura@example.com'],
      sections: ['الحسابات', 'القائمة'],
      pages: {
        overview: 'نظرة عامة',
        transactions: 'المعاملات',
        budgets: 'الميزانيات',
        invoices: 'الفواتير',
        reports: 'التقارير',
        settings: 'الإعدادات'
      },
      accounts: {
        all: ['كل الحسابات', 'الرصيد الإجمالي', 'ك'],
        current: ['الحساب الجاري', '•••• 4821', 'ج'],
        savings: ['حساب التوفير', '•••• 7730', 'ت'],
        card: ['بطاقة الشركة', '•••• 1094', 'ب']
      },
      fiscal: 'السنة المالية',
      ui: {
        search: 'ابحث في المعاملات',
        keys: 'Ctrl K',
        fold: 'إظهار القائمة أو طيّها',
        alerts: 'التنبيهات',
        account: 'حسابك',
        close: 'إغلاق',
        cancel: 'إلغاء',
        save: 'احفظ',
        saveChanges: 'احفظ التغييرات',
        edit: 'عدّل',
        undo: 'تراجع',
        export: 'تصدير',
        exporting: 'جارٍ التصدير…',
        markRead: 'تحديد الكل كمقروء',
        settings: 'الإعدادات',
        invite: 'ادعُ محاسبك',
        help: 'مركز المساعدة',
        prevMonth: 'الشهر السابق',
        nextMonth: 'الشهر التالي',
        pickMonth: 'اختر الشهر',
        month: 'الشهر',
        of: 'من',
        prev: 'السابق',
        next: 'التالي',
        page: 'الصفحة',
        required: 'هذا الحقل مطلوب.',
        badAmount: 'اكتب مبلغًا أكبر من صفر، بالأرقام فقط.',
        badDate: 'اختر تاريخًا بين {a} و{b}.',
        add: 'أضف معاملة',
        accountLabel: 'الحساب',
        dueOn: 'تستحق في {d}',
        monthYear: '{m} {y}',
        period: '{a} – {b}',
        none: '—'
      },
      alerts: [
        ['فاتورة الإنترنت والاتصالات متأخرة يومين', 'اليوم'],
        ['تجاوز بند التسويق ميزانية نوفمبر', 'قبل ساعتين'],
        ['الفاتورة {n} تجاوزت موعد السداد', 'أمس'],
        ['وصلت دفعة من مكتب أفق للاستشارات', 'قبل 3 أيام']
      ],
      cats: {
        payroll: 'الرواتب',
        rent: 'الإيجار',
        marketing: 'التسويق',
        supplies: 'المستلزمات',
        travel: 'السفر والتنقل',
        utilities: 'الكهرباء والاتصالات',
        software: 'البرامج والاشتراكات',
        other: 'مصروفات أخرى',
        sales: 'المبيعات',
        services: 'الخدمات',
        returns: 'عوائد الادخار',
        transfer: 'تحويل بين الحسابات'
      },
      catGroups: ['المصروفات', 'الدخل'],
      types: { income: 'دخل', expense: 'مصروف', transfer: 'تحويل' },
      payees: {
        rent: 'إيجار المكتب',
        payroll: 'رواتب الموظفين',
        supplies0: 'مستلزمات مكتبية',
        supplies1: 'ورق وأحبار الطباعة',
        power: 'فاتورة الكهرباء',
        telecom: 'الإنترنت والاتصالات',
        social: 'إعلانات التواصل الاجتماعي',
        searchAds: 'حملة إعلانات البحث',
        design: 'اشتراك برامج التصميم',
        books: 'برنامج المحاسبة',
        flight: 'رحلة عمل إلى جدة',
        hosting: 'ضيافة واجتماعات',
        profit: 'عائد حساب التوفير',
        toSavings: 'تحويل إلى حساب التوفير',
        cardPay: 'سداد بطاقة الشركة',
        insurance: 'التأمين الطبي للموظفين'
      },
      clients: [
        'مؤسسة الندى للتجارة',
        'شركة رواسي العقارية',
        'مكتب أفق للاستشارات',
        'مطاعم سنابل',
        'مدارس النخبة الأهلية'
      ],
      bills: ['متأخرة يومين', 'غدًا', 'بعد 4 أيام', 'بعد 6 أيام', 'بعد 12 يومًا'],
      overview: {
        lead: '{m} · {a}',
        balance: 'الرصيد في {d}',
        owed: 'المستحق على البطاقة في {d}',
        limit: 'استُخدم {u} من حد {l}',
        change: 'عن نهاية الشهر السابق',
        inflow: 'دخل الشهر',
        outflow: 'خرج الشهر',
        trend: 'الرصيد من {a} إلى {b}: من {x} إلى {y}',
        kpis: ['الدخل', 'المصروفات', 'صافي التدفق النقدي', 'فواتير لم تُحصّل'],
        vsLast: 'عن الشهر السابق',
        overdue: 'منها متأخر: {n}',
        noOverdue: 'لا شيء متأخر',
        bars: ['الدخل والمصروفات', 'آخر 6 أشهر · اضغط شهرًا لاختياره'],
        series: ['الدخل', 'المصروفات'],
        seriesKey: 'أظهر {s} في الرسم أو أخفه',
        pickSeries: 'اختر سلسلة واحدة على الأقل لتظهر في الرسم.',
        net: 'الصافي',
        barLabel: '{m}: الدخل {i}، المصروفات {e}، الصافي {n}',
        flow: ['صافي التدفق النقدي', 'الأشهر الثلاثة القادمة توقّع'],
        actual: 'فعلي',
        forecast: 'متوقع',
        flowLabel: '{m}: {n}',
        flowForecast: '{m} (متوقع): {n}',
        donut: ['المصروفات حسب الفئة', 'إجمالي المصروفات', 'من المصروفات', 'لا مصروفات في هذا الحساب لهذا الشهر.'],
        catKey: '{c}: {n}، {p}',
        viewTx: 'اعرض معاملات {c}',
        budgets: ['الميزانيات هذا الشهر', 'إدارة الميزانيات'],
        bills: ['فواتير قادمة', 'ادفع', 'مدفوعة', 'ادفع {p} ({n})'],
        recent: ['آخر المعاملات', 'عرض الكل']
      },
      tx: {
        lead: 'كل ما دخل حسابات النشاط وخرج منها.',
        search: 'ابحث بالاسم أو الفئة',
        type: 'النوع',
        types: ['كل الأنواع', 'الدخل', 'المصروفات', 'التحويلات'],
        cat: 'الفئة',
        anyCat: 'كل الفئات',
        date: 'الفترة',
        dates: ['الشهر المختار', 'آخر 3 أشهر', 'آخر 6 أشهر'],
        head: ['التاريخ', 'الوصف', 'الفئة', 'الحساب', 'المبلغ'],
        catOf: 'فئة {p}',
        pick: 'اختر {p}',
        pickAll: 'اختر كل معاملات الصفحة',
        picked: 'المحدد: {n}',
        moveTo: 'انقل إلى فئة',
        clear: 'إلغاء التحديد',
        remove: 'احذف',
        none: ['لا معاملات تطابق البحث.', 'جرّب كلمة أخرى أو وسّع الفترة.', 'امسح البحث والفلاتر'],
        sortBy: 'رتّب حسب {name}',
        totals: 'الداخل {i} · الخارج {o}',
        only: 'تعرض معاملات {a} فقط',
        allAccts: 'اعرض كل الحسابات',
        receipt: 'إيصال',
        note: 'ملاحظة',
        toAcct: 'إلى {a}'
      },
      detail: {
        cleared: 'مقيّدة',
        date: 'التاريخ',
        account: 'الحساب',
        category: 'الفئة',
        ref: 'رقم المرجع',
        recurring: 'تتكرر',
        monthly: 'كل شهر',
        once: 'مرة واحدة',
        receipt: 'الإيصال',
        noReceipt: 'لا إيصال مرفق بعد.',
        attach: 'أرفق إيصالًا',
        uploading: 'جارٍ رفع الإيصال…',
        download: 'نزّل الإيصال',
        receiptTitle: 'فاتورة ضريبية مبسطة',
        receiptNo: 'رقم الفاتورة',
        receiptSub: 'المبلغ قبل الضريبة',
        receiptVat: 'ضريبة القيمة المضافة 15%',
        receiptTotal: 'الإجمالي',
        receiptThanks: 'شكرًا لتعاملكم معنا',
        receiptQr: 'رمز الفاتورة',
        notes: 'ملاحظات',
        notesHint: 'تظهر لك ولمحاسبك فقط.',
        remove: 'احذف المعاملة',
        duplicate: 'كرّر المعاملة'
      },
      add: {
        title: 'معاملة جديدة',
        kind: 'النوع',
        kinds: ['مصروف', 'دخل'],
        amount: 'المبلغ ({c})',
        payee: 'الوصف',
        payeeHint: 'مثل: فاتورة الكهرباء',
        category: 'الفئة',
        date: 'التاريخ',
        account: 'الحساب',
        recurring: 'معاملة متكررة',
        recurringHint: 'تتكرر كل شهر في اليوم نفسه، وتظهر في الفواتير القادمة.',
        go: 'أضف المعاملة'
      },
      budgets: {
        lead: 'حدود الصرف الشهرية لكل فئة في {m}، من كل الحسابات.',
        totals: ['الميزانية', 'المصروف', 'المتبقي'],
        spent: '{s} من {b}',
        left: 'بقي {n}',
        near: 'اقتربت من الحد',
        over: 'تجاوزت الحد بـ {n}',
        ok: 'ضمن الحد',
        edit: 'عدّل ميزانية {c}',
        amount: 'ميزانية {c} الشهرية ({u})',
        goal: [
          'هدف الادخار',
          'احتياطي يغطي 6 أشهر من التشغيل',
          'ادّخرت {s} من {g}',
          'انقل {n} إلى التوفير',
          'بقي {n} للوصول إلى الهدف'
        ]
      },
      invoices: {
        lead: 'فواتير العملاء، شاملة ضريبة القيمة المضافة 15%.',
        add: 'فاتورة جديدة',
        tabs: ['الكل', 'مسودة', 'مُرسلة', 'مدفوعة', 'متأخرة'],
        statuses: { draft: 'مسودة', sent: 'مُرسلة', paid: 'مدفوعة', overdue: 'متأخرة' },
        head: ['الفاتورة', 'العميل', 'الإصدار', 'الاستحقاق', 'المبلغ', 'الحالة', 'إجراء'],
        send: 'أرسل',
        markPaid: 'سجّل الدفع',
        remind: 'ذكّر العميل',
        open: 'افتح الفاتورة {n}',
        sums: ['مستحق لم يُحصّل', 'متأخر عن موعده', 'حُصّل في {m}'],
        none: 'لا فواتير بهذه الحالة.',
        doc: {
          title: 'فاتورة ضريبية',
          to: 'العميل',
          vatNo: 'الرقم الضريبي',
          issued: 'تاريخ الإصدار',
          due: 'تاريخ الاستحقاق',
          item: 'البند',
          qty: 'الكمية',
          price: 'السعر',
          sum: 'المجموع',
          subtotal: 'المجموع قبل الضريبة',
          vat: 'ضريبة القيمة المضافة 15%',
          total: 'الإجمالي المستحق',
          pdf: 'نزّل الفاتورة'
        },
        services: [
          'تصميم هوية بصرية',
          'تصميم منشورات شهرية',
          'طباعة كتيبات (500 نسخة)',
          'إدارة حسابات التواصل',
          'تصوير منتجات'
        ],
        create: {
          title: 'فاتورة جديدة',
          client: 'العميل',
          pickClient: 'اختر العميل',
          due: 'موعد السداد',
          dues: ['عند الاستلام', 'خلال 15 يومًا', 'خلال 30 يومًا'],
          lines: 'البنود',
          desc: 'وصف البند {n}',
          qty: 'كمية البند {n}',
          price: 'سعر الوحدة للبند {n} ({c})',
          descShort: 'الوصف',
          qtyShort: 'الكمية',
          priceShort: 'سعر الوحدة',
          addLine: 'أضف بندًا',
          removeLine: 'احذف البند {n}',
          badLine: 'أكمل وصف كل بند وكميته وسعره.',
          draft: 'احفظ كمسودة',
          send: 'أنشئ وأرسل'
        }
      },
      reports: {
        lead: 'قارن بين فترتين، وانظر أين تغيّرت الأرقام.',
        periods: ['الشهر مقابل السابق', '3 أشهر مقابل 3 قبلها'],
        periodLabel: 'المقارنة',
        head: ['البند', 'الحالية', 'السابقة', 'التغيّر'],
        income: 'الدخل',
        expenses: 'المصروفات',
        net: 'صافي الربح',
        margin: 'هامش الربح',
        compare: 'الفترة الحالية: {a} · السابقة: {b}',
        summary: 'الدخل والمصروفات والربح',
        table: 'المقارنة بندًا بندًا',
        ytd: ['منذ بداية السنة المالية', 'من {a} إلى {b}', 'الدخل', 'المصروفات', 'الصافي'],
        ytdNote: 'تبدأ البيانات في يونيو 2026.',
        exportPdf: 'صدّر التقرير',
        loading: 'جارٍ تجهيز المقارنة…'
      },
      settings: {
        tabs: ['عام', 'التنبيهات'],
        name: 'اسم النشاط',
        vat: 'الرقم الضريبي',
        badVat: 'الرقم الضريبي 15 رقمًا، يبدأ بـ 3 وينتهي بـ 3.',
        vatValue: '300123456700003',
        currency: 'عملة العرض',
        currencies: ['الريال السعودي (ر.س)', 'الدولار الأمريكي', 'الدرهم الإماراتي'],
        base: 'تُعرض المبالغ بالريال السعودي كما سُجّلت.',
        rate: 'تُحوّل المبالغ بسعر مرجعي: 1 {c} = {r} ر.س',
        fy: 'بداية السنة المالية',
        fyHint: 'السنة المالية الحالية: {a} – {b}',
        notify: [
          ['تذكير بالفواتير', 'قبل موعد السداد بثلاثة أيام.'],
          ['تنبيه الميزانية', 'عند صرف 80% من ميزانية أي فئة.'],
          ['المصروفات الكبيرة', 'عند كل مصروف أكبر من الحد أدناه.'],
          ['ملخص أسبوعي', 'كل أحد على بريدك.'],
          ['تحصيل الفواتير', 'عندما يدفع عميل فاتورته.']
        ],
        threshold: 'حد المصروف الكبير ({c})'
      },
      toasts: {
        added: 'أُضيفت المعاملة',
        removed: 'حُذفت المعاملات المحددة: {n}',
        removedOne: 'حُذفت المعاملة',
        recat: 'تغيّرت الفئة إلى «{c}»',
        recatMany: 'نُقلت المعاملات المحددة إلى «{c}»: {n}',
        exported: 'صُدّر الملف، وتجده في التنزيلات',
        paid: 'دُفعت {p}، والرصيد الآن {b}',
        budget: 'حُفظت ميزانية {c}',
        moved: 'نُقل {b} إلى حساب التوفير',
        sent: 'أُرسلت الفاتورة {i}',
        markedPaid: 'سُجّل دفع الفاتورة {i}، وأُضيف مبلغها إلى الحساب الجاري',
        reminded: 'أُرسل تذكير بالفاتورة {i}',
        created: 'أُنشئت الفاتورة {i} وأُرسلت',
        drafted: 'حُفظت الفاتورة {i} كمسودة',
        attached: 'أُرفق الإيصال',
        downloaded: 'نُزّل الملف',
        saved: 'حُفظت الإعدادات',
        help: 'فُتح مركز المساعدة',
        invited: 'فُتحت دعوة المحاسب',
        duplicated: 'كُرّرت المعاملة'
      }
    },
    en: {
      money: '{c} {n}',
      cur: ['SAR', 'USD', 'AED'],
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
      short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      business: 'Design and marketing studio',
      me: ['Noura Alshammari', 'Finance manager', 'N', 'noura@example.com'],
      sections: ['Accounts', 'Menu'],
      pages: {
        overview: 'Overview',
        transactions: 'Transactions',
        budgets: 'Budgets',
        invoices: 'Invoices',
        reports: 'Reports',
        settings: 'Settings'
      },
      accounts: {
        all: ['All accounts', 'Total balance', 'A'],
        current: ['Current account', '•••• 4821', 'C'],
        savings: ['Savings account', '•••• 7730', 'S'],
        card: ['Company card', '•••• 1094', 'K']
      },
      fiscal: 'Fiscal year',
      ui: {
        search: 'Search transactions',
        keys: 'Ctrl K',
        fold: 'Show or fold the menu',
        alerts: 'Alerts',
        account: 'Your account',
        close: 'Close',
        cancel: 'Cancel',
        save: 'Save',
        saveChanges: 'Save changes',
        edit: 'Edit',
        undo: 'Undo',
        export: 'Export',
        exporting: 'Exporting…',
        markRead: 'Mark all as read',
        settings: 'Settings',
        invite: 'Invite your accountant',
        help: 'Help center',
        prevMonth: 'Previous month',
        nextMonth: 'Next month',
        pickMonth: 'Pick the month',
        month: 'Month',
        of: 'of',
        prev: 'Previous',
        next: 'Next',
        page: 'Page',
        required: 'This field is required.',
        badAmount: 'Type an amount above zero, in digits only.',
        badDate: 'Pick a date from {a} to {b}.',
        add: 'Add a transaction',
        accountLabel: 'Account',
        dueOn: 'Due {d}',
        monthYear: '{m} {y}',
        period: '{a} – {b}',
        none: '—'
      },
      alerts: [
        ['The internet and phone bill is 2 days overdue', 'Today'],
        ['Marketing went over its November budget', '2 hours ago'],
        ['Invoice {n} is past its due date', 'Yesterday'],
        ['A payment arrived from Ufuq Consulting', '3 days ago']
      ],
      cats: {
        payroll: 'Payroll',
        rent: 'Rent',
        marketing: 'Marketing',
        supplies: 'Supplies',
        travel: 'Travel',
        utilities: 'Power and phone',
        software: 'Software',
        other: 'Other costs',
        sales: 'Sales',
        services: 'Services',
        returns: 'Savings profit',
        transfer: 'Transfer between accounts'
      },
      catGroups: ['Expenses', 'Income'],
      types: { income: 'Income', expense: 'Expense', transfer: 'Transfer' },
      payees: {
        rent: 'Office rent',
        payroll: 'Staff salaries',
        supplies0: 'Office supplies',
        supplies1: 'Printing paper and ink',
        power: 'Electricity bill',
        telecom: 'Internet and phone',
        social: 'Social media ads',
        searchAds: 'Search ads campaign',
        design: 'Design software plan',
        books: 'Accounting software',
        flight: 'Work trip to Jeddah',
        hosting: 'Meetings and hospitality',
        profit: 'Savings account profit',
        toSavings: 'Transfer to savings',
        cardPay: 'Company card payment',
        insurance: 'Staff health insurance'
      },
      clients: [
        'Alnada Trading',
        'Rawasi Real Estate',
        'Ufuq Consulting',
        'Sanabel Restaurants',
        'Elite Private Schools'
      ],
      bills: ['2 days overdue', 'Tomorrow', 'In 4 days', 'In 6 days', 'In 12 days'],
      overview: {
        lead: '{m} · {a}',
        balance: 'Balance on {d}',
        owed: 'Owed on the card on {d}',
        limit: '{u} used of a {l} limit',
        change: 'since the end of last month',
        inflow: 'In this month',
        outflow: 'Out this month',
        trend: 'Balance from {a} to {b}: from {x} to {y}',
        kpis: ['Income', 'Expenses', 'Net cash flow', 'Unpaid invoices'],
        vsLast: 'vs last month',
        overdue: 'Overdue: {n}',
        noOverdue: 'Nothing overdue',
        bars: ['Income and expenses', 'Last 6 months · press a month to pick it'],
        series: ['Income', 'Expenses'],
        seriesKey: 'Show or hide {s} in the chart',
        pickSeries: 'Pick at least one series to show in the chart.',
        net: 'Net',
        barLabel: '{m}: income {i}, expenses {e}, net {n}',
        flow: ['Net cash flow', 'The next three months are a forecast'],
        actual: 'Actual',
        forecast: 'Forecast',
        flowLabel: '{m}: {n}',
        flowForecast: '{m} (forecast): {n}',
        donut: ['Expenses by category', 'Total expenses', 'of expenses', 'No expenses in this account this month.'],
        catKey: '{c}: {n}, {p}',
        viewTx: 'See the {c} transactions',
        budgets: ['Budgets this month', 'Manage budgets'],
        bills: ['Upcoming bills', 'Pay', 'Paid', 'Pay {p} ({n})'],
        recent: ['Latest transactions', 'See all']
      },
      tx: {
        lead: 'Everything that came into the business accounts and went out.',
        search: 'Search by name or category',
        type: 'Type',
        types: ['All types', 'Income', 'Expenses', 'Transfers'],
        cat: 'Category',
        anyCat: 'All categories',
        date: 'Period',
        dates: ['The chosen month', 'Last 3 months', 'Last 6 months'],
        head: ['Date', 'Description', 'Category', 'Account', 'Amount'],
        catOf: 'Category of {p}',
        pick: 'Select {p}',
        pickAll: 'Select every transaction on this page',
        picked: 'Selected: {n}',
        moveTo: 'Move to a category',
        clear: 'Clear selection',
        remove: 'Delete',
        none: [
          'No transactions match the search.',
          'Try another word, or a longer period.',
          'Clear search and filters'
        ],
        sortBy: 'Sort by {name}',
        totals: 'In {i} · Out {o}',
        only: 'Showing {a} only',
        allAccts: 'Show every account',
        receipt: 'Receipt',
        note: 'Note',
        toAcct: 'To {a}'
      },
      detail: {
        cleared: 'Cleared',
        date: 'Date',
        account: 'Account',
        category: 'Category',
        ref: 'Reference',
        recurring: 'Repeats',
        monthly: 'Every month',
        once: 'Once',
        receipt: 'Receipt',
        noReceipt: 'No receipt attached yet.',
        attach: 'Attach a receipt',
        uploading: 'Uploading the receipt…',
        download: 'Download the receipt',
        receiptTitle: 'Simplified tax invoice',
        receiptNo: 'Invoice number',
        receiptSub: 'Amount before VAT',
        receiptVat: 'VAT 15%',
        receiptTotal: 'Total',
        receiptThanks: 'Thank you for your business',
        receiptQr: 'Invoice code',
        notes: 'Notes',
        notesHint: 'Only you and your accountant see them.',
        remove: 'Delete the transaction',
        duplicate: 'Duplicate'
      },
      add: {
        title: 'New transaction',
        kind: 'Type',
        kinds: ['Expense', 'Income'],
        amount: 'Amount ({c})',
        payee: 'Description',
        payeeHint: 'For example: electricity bill',
        category: 'Category',
        date: 'Date',
        account: 'Account',
        recurring: 'Recurring transaction',
        recurringHint: 'It repeats every month on the same day, and shows in the upcoming bills.',
        go: 'Add the transaction'
      },
      budgets: {
        lead: 'Monthly spending limits per category in {m}, from every account.',
        totals: ['Budget', 'Spent', 'Left'],
        spent: '{s} of {b}',
        left: '{n} left',
        near: 'Close to the limit',
        over: 'Over the limit by {n}',
        ok: 'Within the limit',
        edit: 'Edit the {c} budget',
        amount: 'Monthly {c} budget ({u})',
        goal: [
          'Savings goal',
          'A reserve for 6 months of running costs',
          '{s} saved of {g}',
          'Move {n} to savings',
          '{n} to go'
        ]
      },
      invoices: {
        lead: 'Invoices to clients, VAT 15% included.',
        add: 'New invoice',
        tabs: ['All', 'Draft', 'Sent', 'Paid', 'Overdue'],
        statuses: { draft: 'Draft', sent: 'Sent', paid: 'Paid', overdue: 'Overdue' },
        head: ['Invoice', 'Client', 'Issued', 'Due', 'Amount', 'Status', 'Action'],
        send: 'Send',
        markPaid: 'Record payment',
        remind: 'Remind the client',
        open: 'Open invoice {n}',
        sums: ['Still to collect', 'Past due', 'Collected in {m}'],
        none: 'No invoices with this status.',
        doc: {
          title: 'Tax invoice',
          to: 'Client',
          vatNo: 'VAT number',
          issued: 'Issued on',
          due: 'Due on',
          item: 'Item',
          qty: 'Qty',
          price: 'Price',
          sum: 'Amount',
          subtotal: 'Subtotal before VAT',
          vat: 'VAT 15%',
          total: 'Total due',
          pdf: 'Download the invoice'
        },
        services: [
          'Brand identity design',
          'Monthly social posts',
          'Printed brochures (500 copies)',
          'Social media management',
          'Product photography'
        ],
        create: {
          title: 'New invoice',
          client: 'Client',
          pickClient: 'Pick the client',
          due: 'Payment terms',
          dues: ['On receipt', 'Within 15 days', 'Within 30 days'],
          lines: 'Lines',
          desc: 'Description of line {n}',
          qty: 'Quantity of line {n}',
          price: 'Unit price of line {n} ({c})',
          descShort: 'Description',
          qtyShort: 'Qty',
          priceShort: 'Unit price',
          addLine: 'Add a line',
          removeLine: 'Remove line {n}',
          badLine: 'Fill in the description, quantity and price of every line.',
          draft: 'Save as draft',
          send: 'Create and send'
        }
      },
      reports: {
        lead: 'Compare two periods, and see where the numbers moved.',
        periods: ['Month vs the one before', '3 months vs the 3 before'],
        periodLabel: 'Comparison',
        head: ['Item', 'This period', 'Before', 'Change'],
        income: 'Income',
        expenses: 'Expenses',
        net: 'Net profit',
        margin: 'Profit margin',
        compare: 'This period: {a} · Before: {b}',
        summary: 'Income, expenses and profit',
        table: 'Item by item',
        ytd: ['Fiscal year to date', 'From {a} to {b}', 'Income', 'Expenses', 'Net'],
        ytdNote: 'The data starts in June 2026.',
        exportPdf: 'Export the report',
        loading: 'Preparing the comparison…'
      },
      settings: {
        tabs: ['General', 'Alerts'],
        name: 'Business name',
        vat: 'VAT number',
        badVat: 'A VAT number has 15 digits, starting and ending with 3.',
        vatValue: '300123456700003',
        currency: 'Display currency',
        currencies: ['Saudi riyal (SAR)', 'US dollar (USD)', 'UAE dirham (AED)'],
        base: 'Amounts show in Saudi riyals, as they were recorded.',
        rate: 'Amounts are converted at a reference rate: 1 {c} = {r} SAR',
        fy: 'Fiscal year starts in',
        fyHint: 'This fiscal year: {a} – {b}',
        notify: [
          ['Bill reminders', 'Three days before a bill is due.'],
          ['Budget alerts', 'When a category reaches 80% of its budget.'],
          ['Large expenses', 'For every expense above the limit below.'],
          ['Weekly summary', 'Every Sunday, by email.'],
          ['Invoice payments', 'When a client pays an invoice.']
        ],
        threshold: 'Large expense limit ({c})'
      },
      toasts: {
        added: 'Transaction added',
        removed: 'Selected transactions deleted: {n}',
        removedOne: 'Transaction deleted',
        recat: 'Category changed to “{c}”',
        recatMany: 'Selected transactions moved to “{c}”: {n}',
        exported: 'The file is ready in your downloads',
        paid: '{p} paid; the balance is now {b}',
        budget: 'The {c} budget is saved',
        moved: '{b} moved to the savings account',
        sent: 'Invoice {i} sent',
        markedPaid: 'Invoice {i} recorded as paid; its amount reached the current account',
        reminded: 'A reminder for invoice {i} was sent',
        created: 'Invoice {i} created and sent',
        drafted: 'Invoice {i} saved as a draft',
        attached: 'Receipt attached',
        downloaded: 'The file was downloaded',
        saved: 'Settings saved',
        help: 'The help center is open',
        invited: 'The accountant invite is open',
        duplicated: 'Transaction duplicated'
      }
    }
  };

  // The colour of each expense category: the identity's chart colors in their order (eight categories, eight
  // series colors; each mode has its own steps, so they stay visible on a dark surface).
  function catCss() {
    var out = [];
    EXP.forEach(function (c, i) {
      out.push(
        '.fn-seg[data-c="' + c + '"] { stroke: var(--color-chart-' + (i + 1) + '); }',
        '.fn-dot[data-c="' + c + '"] { background: var(--color-chart-' + (i + 1) + '); }'
      );
    });
    return out;
  }

  var CSS = [
    // Plain keys and fields take the scene's look; the recipe button keeps its own (low specificity on purpose).
    ':where(.fn-app, .fn-veil, .fn-toasts) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.fn-app, .fn-veil, .fn-toasts) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.fn-app, .fn-veil, .fn-toasts) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    'button:disabled { cursor: not-allowed; }',
    '.fn-app { display: grid; grid-template-columns: 15.5rem minmax(0, 1fr); min-block-size: 46rem; background: var(--color-background); }',
    '.fn-app[data-folded="true"] { grid-template-columns: 4.75rem minmax(0, 1fr); }',
    // The dark side menu: the accounts with their balances, the pages, the fiscal year.
    '.fn-side { display: flex; flex-direction: column; gap: var(--space-5); min-inline-size: 0; padding: var(--space-4) var(--space-3); color: var(--color-neutral-100); background: color-mix(in srgb, var(--color-primary-950) 38%, var(--color-neutral-900)); border-inline-end: 1px solid color-mix(in srgb, var(--color-neutral-50) 10%, transparent); }',
    '.fn-side :focus-visible, .fn-drawer :focus-visible { outline-color: var(--color-neutral-50); }',
    '.fn-brand { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.fn-mark { display: grid; place-items: center; flex: none; inline-size: 2.1rem; block-size: 2.1rem; border-radius: var(--radius-md); color: var(--color-neutral-950); background: linear-gradient(135deg, var(--color-primary-200), var(--color-secondary-300)); font-family: var(--font-heading); font-weight: 700; }',
    '.fn-mark::after { content: attr(data-l); }',
    '.fn-brand-text { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.fn-brand-text strong { font-family: var(--font-heading); overflow-wrap: anywhere; }',
    '.fn-brand-text small { color: var(--color-neutral-300); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.fn-side-title { margin: 0; padding-inline: var(--space-2); color: var(--color-neutral-300); font-size: var(--sc-small); font-weight: 700; }',
    '.fn-group { display: grid; gap: 2px; }',
    '.fn-acct { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0 var(--space-2); inline-size: 100%; padding: var(--space-2); border: 1px solid transparent; border-radius: var(--radius-md); transition: background-color 0.15s, border-color 0.15s; }',
    '.fn-acct:hover { background: color-mix(in srgb, var(--color-neutral-50) 7%, transparent); }',
    '.fn-acct[aria-pressed="true"] { background: color-mix(in srgb, var(--color-neutral-50) 11%, transparent); border-color: color-mix(in srgb, var(--color-primary-300) 75%, transparent); }',
    '.fn-chip { grid-row: span 2; display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-sm); color: var(--color-neutral-950); background: var(--color-primary-200); font-size: var(--sc-small); font-weight: 700; }',
    '[data-a="savings"] > .fn-chip { background: var(--color-secondary-200); }',
    '[data-a="card"] > .fn-chip { background: var(--color-neutral-200); }',
    '[data-a="all"] > .fn-chip { background: linear-gradient(135deg, var(--color-primary-200), var(--color-secondary-200)); }',
    '.fn-acct-name { min-inline-size: 0; color: var(--color-neutral-300); font-size: var(--sc-small); line-height: 1.3; overflow-wrap: anywhere; }',
    '.fn-acct-sum { min-inline-size: 0; color: var(--color-neutral-50); font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.3; overflow-wrap: anywhere; }',
    '.fn-item { position: relative; display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); color: var(--color-neutral-200); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.fn-item-label { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.fn-item:hover { color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-50) 8%, transparent); }',
    '.fn-item[aria-current="page"] { color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-primary-400) 28%, transparent); font-weight: 700; }',
    '.fn-item[aria-current="page"]::before { content: ""; position: absolute; inset-block: 25%; inset-inline-start: 0; inline-size: 3px; border-radius: var(--radius-full); background: var(--color-primary-300); }',
    '.fn-side .hw-icon--circle, .fn-side .hw-icon--square, .fn-side .hw-icon--rounded, .fn-drawer .hw-icon--circle, .fn-drawer .hw-icon--square, .fn-drawer .hw-icon--rounded { background: color-mix(in srgb, var(--color-neutral-50) 8%, transparent); border-color: color-mix(in srgb, var(--color-neutral-50) 18%, transparent); }',
    '.fn-count { margin-inline-start: auto; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-neutral-950); background: var(--color-primary-200); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.fn-fy { display: grid; gap: 2px; margin-block-start: auto; padding: var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-neutral-50) 6%, transparent); font-size: var(--sc-small); }',
    '.fn-fy small { color: var(--color-neutral-300); }',
    '.fn-app[data-folded="true"] .fn-side :is(.fn-brand-text, .fn-side-title, .fn-acct-name, .fn-acct-sum, .fn-fy, .fn-count), .fn-app[data-folded="true"] .fn-side .fn-item-label { display: none; }',
    '.fn-app[data-folded="true"] .fn-side :is(.fn-item, .fn-acct, .fn-brand) { justify-content: center; grid-template-columns: auto; }',
    // The main column and its header.
    '.fn-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-5); min-inline-size: 0; padding: var(--space-5); }',
    '.fn-bar { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.fn-search { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; max-inline-size: 22rem; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.fn-search:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.fn-search input { flex: 1; min-inline-size: 0; padding-block: var(--space-1); background: none; border: 0; outline: none; }',
    '.fn-search input::placeholder { color: var(--color-muted-text); }',
    '.fn-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-size: var(--sc-small); white-space: nowrap; }',
    '.fn-monthpick { display: inline-flex; align-items: center; gap: 2px; padding: 2px; background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.fn-monthpick > button { display: inline-grid; place-items: center; min-block-size: 2rem; border-radius: var(--radius-sm); transition: background-color 0.15s; }',
    '.fn-monthpick > button:not(:disabled):hover, .fn-monthpick > button[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.fn-monthpick > button:disabled { opacity: 0.4; }',
    '.fn-step { inline-size: 2rem; }',
    '.fn-step .hw-icon, .fn-col .hw-icon, .fn-box .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; inline-size: 1em; block-size: 1em; }',
    '.fn-back .hw-icon { transform: rotate(180deg); }',
    '.fn-mlabel { padding-inline: var(--space-2); font-size: var(--sc-small); font-weight: 700; white-space: nowrap; }',
    '.fn-tools { display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.fn-iconbtn { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.15s, color 0.15s; }',
    '.fn-iconbtn:hover, .fn-iconbtn[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.fn-badge { position: absolute; inset-block-start: -5px; inset-inline-end: -5px; min-inline-size: 1.2rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); border: 2px solid var(--color-background); font-size: 0.7rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    '.fn-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-full); color: var(--color-neutral-950); background: linear-gradient(135deg, var(--color-primary-200), var(--color-secondary-200)); font-size: var(--sc-small); font-weight: 700; }',
    '.fn-me-btn { display: inline-flex; border-radius: var(--radius-full); }',
    // Menus under the header (they hang from the header row, inside the scene).
    '.fn-pop { position: absolute; z-index: 6; inset-block-start: calc(100% + var(--space-2)); inset-inline-end: 0; display: grid; gap: var(--space-1); inline-size: min(21rem, 100%); padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.fn-pop[data-at="start"] { inset-inline-end: auto; inset-inline-start: 0; inline-size: min(19rem, 100%); }',
    '.fn-pop[data-anim] { animation: fn-drop 0.18s ease-out; }',
    '@keyframes fn-drop { from { opacity: 0; transform: translateY(-6px); } }',
    '.fn-pop-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.fn-pop-head button { color: var(--color-accent-text); font-weight: 700; }',
    '.fn-pop-item { display: flex; align-items: start; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); transition: background-color 0.15s; }',
    '.fn-pop-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fn-pop-item > span:last-child { display: grid; min-inline-size: 0; }',
    '.fn-pop-item small { color: var(--color-muted-text); }',
    '.fn-unread { flex: none; inline-size: 0.55rem; block-size: 0.55rem; margin-block-start: 0.45em; border-radius: 50%; background: var(--color-primary); }',
    '.fn-pop-item[data-read="true"] .fn-unread { background: transparent; }',
    '.fn-pop hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.fn-pop-who { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); }',
    '.fn-pop-who > span:last-child { display: grid; min-inline-size: 0; }',
    '.fn-pop-who small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.fn-mgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-1); }',
    '.fn-mgrid > button { display: grid; gap: 0; justify-items: center; padding: var(--space-2) var(--space-1); border-radius: var(--radius-md); border: 1px solid var(--color-border); transition: background-color 0.15s, border-color 0.15s; }',
    '.fn-mgrid > button:hover { border-color: var(--color-control-border); }',
    '.fn-mgrid > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.fn-mgrid small { opacity: 0.8; font-variant-numeric: tabular-nums; }',
    // Page heading, shared pieces.
    '.fn-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.fn-top h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; }',
    '.fn-top p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.fn-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; line-height: 1.3; transition: background-color 0.15s, transform 0.15s; }',
    '.fn-alt:not(:disabled):hover { background: var(--color-surface); }',
    '.fn-alt:not(:disabled):active { transform: scale(0.98); }',
    '.fn-alt:disabled { opacity: 0.45; }',
    '.fn-alt[data-tone="danger"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 50%, var(--color-background)); }',
    '.fn-alt[data-size="sm"] { padding-block: 2px; padding-inline: var(--space-2); }',
    '.fn-link { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.fn-muted { color: var(--color-muted-text); }',
    '.fn-num { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.fn-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.fn-seg > button { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.fn-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.fn-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.fn-tabs > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; transition: color 0.15s, border-color 0.15s; }',
    '.fn-tabs > button:hover { color: var(--color-on-surface); }',
    '.fn-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.fn-tabs small { padding-inline: var(--space-1); border-radius: var(--radius-full); background: var(--color-background); border: 1px solid var(--color-border); font-variant-numeric: tabular-nums; }',
    '.fn-pill { display: inline-flex; align-items: center; gap: 3px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; white-space: nowrap; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-background)); }',
    '.fn-pill[data-tone="paid"], .fn-pill[data-tone="ok"], .fn-pill[data-tone="income"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.fn-pill[data-tone="sent"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.fn-pill[data-tone="near"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.fn-pill[data-tone="overdue"], .fn-pill[data-tone="over"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.fn-pill .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.fn-kpi[data-tone="late"] { background: color-mix(in srgb, var(--color-danger) 7%, var(--color-background)); border-color: color-mix(in srgb, var(--color-danger) 22%, var(--color-border)); }',
    '.fn-amt { font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.fn-amt[data-tone="income"] { color: var(--color-success); }',
    '.fn-amt[data-tone="transfer"] { color: var(--color-muted-text); font-weight: 400; }',
    '.fn-delta { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px var(--space-1); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.fn-delta[data-tone="up"] { color: var(--color-success); }',
    '.fn-delta[data-tone="down"] { color: var(--color-danger); }',
    '.fn-delta small, .hw-kpi-delta small { margin-inline-start: var(--space-1); color: var(--color-muted-text); font-weight: 400; white-space: nowrap; }',
    '.hw-kpi-delta { flex-wrap: wrap; }',
    '.fn-delta .hw-delta { font-weight: 700; }',
    '.fn-bang { display: inline-grid; place-items: center; flex: none; inline-size: 1.2em; block-size: 1.2em; border-radius: 50%; background: currentColor; font-size: 0.8em; font-weight: 700; line-height: 1; }',
    '.fn-bang::after { content: "!"; color: var(--color-background); }',
    // The balance.
    '.fn-hero { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-5); overflow: clip; border-radius: var(--radius-lg); background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 13%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 9%, var(--color-background))); border: 1px solid color-mix(in srgb, var(--color-primary) 22%, var(--color-border)); }',
    '.fn-hero-info { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-2); }',
    '.fn-hero-label { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-hero-label strong { color: var(--color-on-surface); }',
    '.fn-big { margin: 0; font-family: var(--font-numerals); font-size: calc(var(--sc-h1) * 1.2); font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.fn-flows { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.fn-flow { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px var(--space-2); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-background) 70%, transparent); font-size: var(--sc-small); }',
    '.fn-flow b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.fn-field.fn-hero-acct { display: none; }',
    '.fn-trend { position: relative; min-block-size: 6.5rem; }',
    '.fn-trend-line { fill: none; stroke: var(--color-chart-1); stroke-width: var(--chart-stroke); vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }',
    '.fn-trend-fill { fill: var(--color-chart-1); fill-opacity: var(--chart-area); }',
    '.fn-trend-band { fill: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fn-trend-end { position: absolute; inline-size: 0.75rem; block-size: 0.75rem; margin-block-start: -0.375rem; margin-inline-start: -0.375rem; border-radius: 50%; background: var(--color-chart-1); border: 2px solid var(--color-background); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-chart-1) 22%, transparent); }',
    '.fn-trend-axis { display: flex; justify-content: space-between; gap: var(--space-2); margin-block-start: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-limit { display: grid; gap: var(--space-1); font-size: var(--sc-small); }',
    // The soft cards.
    '.fn-kpis { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(9.5rem, 100%), 1fr)); }',
    // The overview's four numbers are the identity's number cards (ctx.kpi in a key); the invoice sums keep these.
    '.fn-kpi { display: grid; align-content: start; gap: var(--space-1); min-inline-size: 0; padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); transition: transform 0.2s ease-out, box-shadow 0.2s ease-out; }',
    'button.hw-kpi { inline-size: 100%; text-align: start; transition: transform 0.2s ease-out, box-shadow 0.2s ease-out; }',
    '.fn-kpi:hover, button.hw-kpi:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }',
    '.fn-kpi[data-tone="in"] { background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); border-color: color-mix(in srgb, var(--color-primary) 22%, var(--color-border)); }',
    '.fn-kpi[data-tone="out"] { background: color-mix(in srgb, var(--color-secondary) 10%, var(--color-background)); border-color: color-mix(in srgb, var(--color-secondary) 25%, var(--color-border)); }',
    '.fn-kpi[data-tone="net"] { background: color-mix(in srgb, var(--color-success) 8%, var(--color-background)); border-color: color-mix(in srgb, var(--color-success) 22%, var(--color-border)); }',
    '.fn-kpi[data-tone="owed"] { background: color-mix(in srgb, var(--color-warning) 8%, var(--color-background)); border-color: color-mix(in srgb, var(--color-warning) 22%, var(--color-border)); }',
    '.fn-kpi > span:first-child { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-kpi strong { font-family: var(--font-numerals); font-size: clamp(var(--sc-h3), 3.1cqi, var(--sc-h2)); line-height: 1.2; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    // Panels and charts.
    '.fn-pair { display: grid; gap: var(--space-4); grid-template-columns: minmax(0, 1fr); }',
    '.fn-panel { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); min-inline-size: 0; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.fn-panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.fn-panel-head > div { display: grid; min-inline-size: 0; }',
    '.fn-panel h3 { margin: 0; font-size: var(--sc-h3); line-height: 1.3; }',
    '.fn-panel-head small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); font-size: var(--sc-small); }',
    '.fn-legend > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-full); border: 1px solid var(--color-border); color: var(--color-on-surface); transition: opacity 0.15s, background-color 0.15s; }',
    '.fn-legend > button:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fn-legend > button[aria-pressed="false"] { color: var(--color-muted-text); }',
    '.fn-legend > button[aria-pressed="false"] .fn-key { background: transparent; box-shadow: inset 0 0 0 1.5px var(--color-control-border); }',
    '.fn-legend > span { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); }',
    '.fn-key { flex: none; inline-size: 0.75em; block-size: 0.75em; border-radius: 3px; background: var(--color-chart-1); }',
    '.fn-key[data-s="1"] { background: var(--color-chart-2); }',
    '.fn-key[data-s="dash"] { block-size: 0; border-radius: 0; background: none; border-block-start: 2px dashed var(--color-chart-1); }',
    '.fn-key[data-s="line"] { block-size: 0; border-radius: 0; background: none; border-block-start: var(--chart-stroke) solid var(--color-chart-1); }',
    '.fn-chart { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-1) var(--space-2); }',
    '.fn-axis { display: flex; flex-direction: column; justify-content: space-between; block-size: 12rem; margin-block: -0.5em; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; line-height: 1; text-align: end; }',
    '.fn-canvas { position: relative; block-size: 12rem; min-inline-size: 0; }',
    '.fn-svg { position: absolute; inset: 0; display: block; inline-size: 100%; block-size: 100%; overflow: visible; }',
    '.scene[dir="rtl"] .fn-svg[data-flip="true"] { transform: scaleX(-1); }',
    '.fn-grid { stroke: var(--chart-grid); stroke-width: 1; vector-effect: non-scaling-stroke; }',
    // A full grid draws a line between the months too.
    '.fn-col + .fn-col { border-inline-start: 1px solid var(--chart-grid-x); }',
    '.fn-baseline { stroke: var(--color-control-border); stroke-width: 1; vector-effect: non-scaling-stroke; }',
    '.fn-zero { stroke: var(--color-control-border); stroke-width: 1; stroke-dasharray: 3 3; vector-effect: non-scaling-stroke; }',
    '.fn-band { fill: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fn-r { fill: var(--color-chart-1); }',
    '.fn-r[data-s="1"] { fill: var(--color-chart-2); }',
    '.fn-main[data-anim] .fn-r { transform-box: fill-box; transform-origin: 50% 100%; animation: fn-grow 0.45s ease-out both; }',
    '@keyframes fn-grow { from { transform: scaleY(0); } }',
    '.fn-line { fill: none; stroke: var(--color-chart-1); stroke-width: var(--chart-stroke); vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }',
    '.fn-line[data-f="true"] { stroke-dasharray: 7 6; opacity: 0.8; }',
    '.fn-fill { fill: var(--color-chart-1); fill-opacity: var(--chart-area); }',
    // Direct labels (the chart style): the value over a month's first bar, and at the line's last month.
    '.fn-val { position: absolute; inset-inline-start: 50%; transform: translate(-50%, calc(-100% - 4px)); color: var(--color-on-surface); font-size: 0.7rem; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; pointer-events: none; }',
    '.scene[dir="rtl"] .fn-val { transform: translate(50%, calc(-100% - 4px)); }',
    '.fn-fzone { fill: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.fn-cols { position: absolute; inset: 0; display: flex; }',
    '.fn-col { position: relative; flex: 1; min-inline-size: 0; border-radius: var(--radius-sm); transition: background-color 0.15s; }',
    '.fn-col:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.fn-pt { position: absolute; inset-inline-start: 50%; inline-size: 0.7rem; block-size: 0.7rem; margin-block-start: -0.35rem; margin-inline-start: -0.35rem; border-radius: 50%; background: var(--color-chart-1); border: 2px solid var(--color-surface); transition: transform 0.15s ease-out; }',
    '.fn-pt[data-f="true"] { background: var(--color-surface); border-color: var(--color-chart-1); }',
    '.fn-col:hover .fn-pt, .fn-col:focus-visible .fn-pt { transform: scale(1.35); }',
    '.fn-tip { display: none; position: absolute; z-index: 3; inset-block-start: var(--space-1); inset-inline-start: 50%; transform: translateX(-50%); gap: 2px; inline-size: max-content; max-inline-size: 13rem; padding: var(--space-2); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-md); font-size: var(--sc-small); line-height: 1.35; text-align: start; pointer-events: none; }',
    '.scene[dir="rtl"] .fn-tip { transform: translateX(50%); }',
    '.fn-col:first-child .fn-tip, .scene[dir="rtl"] .fn-col:first-child .fn-tip { inset-inline-start: 0; transform: none; }',
    '.fn-col:last-child .fn-tip, .scene[dir="rtl"] .fn-col:last-child .fn-tip { inset-inline-start: auto; inset-inline-end: 0; transform: none; }',
    '.fn-col:hover .fn-tip, .fn-col:focus-visible .fn-tip { display: grid; }',
    '.fn-tip span { display: flex; align-items: center; gap: var(--space-1); font-variant-numeric: tabular-nums; }',
    '.fn-tip .fn-key { box-shadow: 0 0 0 1px var(--color-background); }',
    '.fn-labels { grid-column: 2; display: flex; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-labels > span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }',
    '.fn-labels > span[data-on="true"] { color: var(--color-on-surface); font-weight: 700; }',
    '.fn-empty-chart { position: absolute; inset: 0; display: grid; place-items: center; padding: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); text-align: center; }',
    // The ring of categories.
    '.fn-donut { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-4); }',
    '.fn-ring { position: relative; flex: none; inline-size: min(11rem, 100%); aspect-ratio: 1; }',
    '.fn-ring svg { display: block; inline-size: 100%; block-size: 100%; }',
    '.fn-track { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 8%, transparent); stroke-width: 14; }',
    '.fn-seg { fill: none; stroke-width: 14; cursor: pointer; pointer-events: stroke; transition: stroke-width 0.18s ease-out, opacity 0.18s ease-out; }',
    '.fn-ring[data-on] .fn-seg:not([data-on]) { opacity: 0.35; }',
    '.fn-seg[data-on], .fn-seg:hover { stroke-width: 18; }',
    '.fn-main[data-anim] .fn-seg { animation: fn-fade 0.4s ease-out both; }',
    '.fn-centre { position: absolute; inset: 20%; display: grid; place-content: center; gap: 2px; text-align: center; line-height: 1.25; pointer-events: none; }',
    '.fn-centre strong { font-family: var(--font-numerals); font-size: var(--sc-body); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.fn-centre small { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.fn-cats { display: grid; flex: 1 1 13rem; gap: 2px; min-inline-size: 0; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.fn-cats button { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-1) var(--space-2); border-radius: var(--radius-md); transition: background-color 0.15s; }',
    '.fn-cats button:hover, .fn-cats button[aria-pressed="true"] { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.fn-cats button[aria-pressed="true"] { font-weight: 700; }',
    '.fn-cats b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.fn-dot { flex: none; inline-size: 0.7em; block-size: 0.7em; border-radius: 50%; }',
    // Meters, budgets, the goal.
    '.fn-meter { display: block; block-size: 0.55rem; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.fn-meter > span { display: block; block-size: 100%; max-inline-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.fn-meter[data-tone="near"] > span { background: var(--color-warning); }',
    '.fn-meter[data-tone="over"] > span { background: var(--color-danger); }',
    '.fn-meter[data-tone="ok"] > span { background: var(--color-success); }',
    '.fn-main[data-anim] .fn-meter > span { animation: fn-fill 0.5s ease-out both; }',
    '@keyframes fn-fill { from { inline-size: 0; } }',
    '.fn-blist { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.fn-brow { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.fn-brow:last-child { border-block-end: 0; }',
    '.fn-brow > .fn-meter, .fn-brow > .fn-brow-foot, .fn-brow > .fn-bedit { grid-column: 1 / -1; }',
    '.fn-brow-name { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-weight: 700; overflow-wrap: anywhere; }',
    '.fn-brow-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); }',
    '.fn-warn { display: inline-flex; align-items: center; gap: var(--space-1); font-weight: 700; }',
    '.fn-warn[data-tone="near"] { color: var(--color-warning); }',
    '.fn-warn[data-tone="over"] { color: var(--color-danger); }',
    '.fn-warn[data-tone="ok"] { color: var(--color-success); }',
    '.fn-bedit { display: flex; flex-wrap: wrap; align-items: start; gap: var(--space-2); }',
    '.fn-bedit .fn-field { flex: 1 1 10rem; }',
    '.fn-bedit .fn-actions { padding-block-start: 1.6em; }',
    '.fn-totals { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); }',
    '.fn-totals > div { display: grid; gap: 2px; }',
    '.fn-totals span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-totals b { font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.fn-goal { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); }',
    '.fn-goal-ring { position: relative; flex: none; inline-size: 8rem; aspect-ratio: 1; }',
    '.fn-goal-ring svg { display: block; inline-size: 100%; block-size: 100%; transform: rotate(-90deg); }',
    '.fn-goal-track { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 9%, transparent); stroke-width: 10; }',
    '.fn-goal-arc { fill: none; stroke: var(--color-success); stroke-width: 10; stroke-linecap: round; transition: stroke-dasharray 0.4s ease-out; }',
    '.fn-goal-ring strong { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; }',
    '.fn-goal-text { display: grid; flex: 1 1 12rem; gap: var(--space-2); min-inline-size: 0; font-size: var(--sc-small); }',
    '.fn-goal-text p { margin: 0; color: var(--color-muted-text); }',
    '.fn-goal-text .hw-btn { justify-self: start; }',
    // Bills and the short list of transactions.
    '.fn-list { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.fn-list > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.fn-list > li:last-child { border-block-end: 0; }',
    '.fn-list-text { display: grid; flex: 1 1 8rem; min-inline-size: 0; }',
    '.fn-list-text small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.fn-list-text strong, .fn-list-text button { overflow-wrap: anywhere; }',
    '.fn-cal { display: grid; place-items: center; flex: none; inline-size: 2.9rem; padding-block: var(--space-1); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); line-height: 1.15; text-align: center; }',
    '.fn-cal b { font-family: var(--font-numerals); font-size: var(--sc-body); font-variant-numeric: tabular-nums; }',
    '.fn-cal small { font-size: 0.75em; }',
    '.fn-list > li[data-late="true"] .fn-cal { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 11%, var(--color-background)); }',
    '.fn-list > li[data-late="true"] .fn-list-text small { color: var(--color-danger); font-weight: 700; }',
    '.fn-list > li[data-paid="true"] .fn-list-text strong { text-decoration: line-through; color: var(--color-muted-text); }',
    '.fn-open { color: var(--color-on-surface); font-weight: 700; text-align: start; }',
    '.fn-open:hover { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    // Filters, table (cards on a narrow preview), ticks, bulk bar, paging.
    '.fn-filters { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-2) var(--space-3); }',
    '.fn-filters .fn-search { flex: 1 1 14rem; max-inline-size: none; padding-block: var(--space-1); }',
    '.fn-filters .fn-field { flex: 1 1 9rem; }',
    '.fn-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.fn-chips > span { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.fn-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.fn-table th, .fn-table td { padding: var(--space-2); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; }',
    '.fn-table th { color: var(--color-muted-text); font-weight: 700; white-space: nowrap; }',
    '.fn-table th[data-col="amount"], .fn-table td[data-col="amount"] { text-align: end; }',
    '.fn-table th button { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; }',
    '.fn-table th button .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; transform: rotate(90deg); opacity: 0.35; }',
    '.scene[dir="rtl"] .fn-table th button .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.fn-table th[aria-sort] button .hw-icon { opacity: 1; }',
    '.fn-table th[aria-sort="ascending"] button .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .fn-table th[aria-sort="ascending"] button .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.fn-table tbody tr[data-row] { cursor: pointer; transition: background-color 0.15s; }',
    '.fn-table tbody tr[data-row]:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.fn-table tr[data-on="true"] { background: color-mix(in srgb, var(--color-primary) 8%, transparent); }',
    '.fn-table td[data-col="date"] { white-space: nowrap; font-variant-numeric: tabular-nums; }',
    '.fn-desc { display: grid; min-inline-size: 0; }',
    '.fn-desc small { display: flex; flex-wrap: wrap; gap: 2px var(--space-2); color: var(--color-muted-text); }',
    '.fn-tag { display: inline-flex; align-items: center; gap: 2px; }',
    '.fn-tag::before { content: ""; inline-size: 0.45em; block-size: 0.45em; border-radius: 50%; background: currentColor; opacity: 0.6; }',
    '.fn-catsel { max-inline-size: 11rem; padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.fn-catsel:hover { border-color: var(--color-control-border); }',
    '.fn-box { display: inline-grid; place-items: center; inline-size: 1.15em; block-size: 1.15em; vertical-align: middle; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); transition: background-color 0.15s; }',
    '.fn-box[aria-checked="true"], .fn-box[aria-checked="mixed"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.fn-box[aria-checked="mixed"]::after { content: ""; inline-size: 0.55em; block-size: 2px; background: currentColor; }',
    '.fn-bulk { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.fn-bulk[data-anim] { animation: fn-drop 0.18s ease-out; }',
    '.fn-bulk strong { margin-inline-end: auto; }',
    '.fn-bulk button { padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); font-weight: 700; border: 1px solid color-mix(in srgb, var(--color-on-primary) 45%, transparent); }',
    '.fn-bulk button:hover { background: color-mix(in srgb, var(--color-on-primary) 14%, transparent); }',
    '.fn-bulk select { max-inline-size: 100%; padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 0; border-radius: var(--radius-sm); font-size: var(--sc-small); }',
    '.fn-pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-pages { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.fn-pages button { display: grid; place-items: center; min-inline-size: 2em; block-size: 2em; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-variant-numeric: tabular-nums; }',
    '.fn-pages button[aria-current="page"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.fn-pages button:disabled { opacity: 0.45; }',
    '.fn-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-6); text-align: center; }',
    '.fn-empty p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-sum-line { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    // Invoices.
    '.fn-itable td[data-col="num"] { white-space: nowrap; }',
    '.fn-itable td[data-col="act"] { white-space: nowrap; }',
    // Reports.
    '.fn-cmp { display: grid; }',
    '.fn-cmp-row { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 0.8fr); align-items: center; gap: var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.fn-cmp-row > :not(:first-child) { text-align: end; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.fn-cmp-row[data-head="true"] { color: var(--color-muted-text); font-weight: 700; }',
    '.fn-cmp-row[data-head="true"] > * { font-family: inherit; }',
    '.fn-cmp-row[data-strong="true"] { font-size: var(--sc-body); font-weight: 700; }',
    '.fn-cmp-row[data-sub="true"] > :first-child { display: flex; align-items: center; gap: var(--space-2); padding-inline-start: var(--space-3); }',
    '.fn-cmp-row .fn-delta { justify-content: end; }',
    '.fn-duo { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.fn-duo li { display: grid; gap: var(--space-1); }',
    '.fn-duo li > div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); }',
    '.fn-duo b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.fn-duo .fn-meter + .fn-meter { block-size: 0.35rem; }',
    '.fn-duo .fn-meter + .fn-meter > span { background: color-mix(in srgb, var(--color-on-surface) 32%, transparent); }',
    '.fn-skel { display: block; block-size: 1rem; border-radius: var(--radius-sm); background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 7%, transparent), color-mix(in srgb, var(--color-on-surface) 14%, transparent), color-mix(in srgb, var(--color-on-surface) 7%, transparent)); background-size: 200% 100%; animation: fn-shine 1.1s linear infinite; }',
    '@keyframes fn-shine { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    '.fn-skel-list { display: grid; gap: var(--space-3); }',
    // Forms.
    '.fn-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-inline-size: 40rem; }',
    '.fn-row2 { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr)); }',
    '.fn-field { display: grid; align-content: start; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.fn-field > label, .fn-field > span:first-child { font-weight: 700; }',
    '.fn-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.fn-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.fn-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.fn-input { resize: vertical; min-block-size: 5em; }',
    '.fn-error { color: var(--color-danger); font-weight: 700; }',
    '.fn-hint { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-switch-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.fn-switch-row > span { display: grid; flex: 1 1 10rem; min-inline-size: 0; font-size: var(--sc-small); }',
    '.fn-switch-row small { color: var(--color-muted-text); }',
    '.fn-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color 0.2s; }',
    '.fn-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s ease-out; }',
    '.fn-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.fn-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.3em); }',
    '.fn-settings-list { display: grid; margin: 0; padding: 0; list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.fn-settings-list > li { padding: var(--space-3); }',
    '.fn-settings-list > li + li { border-block-start: 1px solid var(--color-border); }',
    // Invoice lines in the dialog.
    '.fn-lines { display: grid; gap: var(--space-2); }',
    '.fn-line-row { display: grid; grid-template-columns: minmax(0, 2.4fr) minmax(0, 0.8fr) minmax(0, 1.2fr) minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); }',
    '.fn-line-row[data-head="true"] { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.fn-line-row .fn-input { padding-inline: var(--space-2); font-size: var(--sc-small); }',
    '.fn-line-sum { font-family: var(--font-numerals); font-size: var(--sc-small); font-variant-numeric: tabular-nums; text-align: end; overflow-wrap: anywhere; }',
    '.fn-line-row .fn-iconbtn { inline-size: 2rem; block-size: 2rem; }',
    '.fn-line-row .fn-iconbtn:disabled { opacity: 0.35; }',
    '.fn-sums { display: grid; gap: var(--space-1); margin: 0; padding: var(--space-3); list-style: none; border-radius: var(--radius-md); background: var(--color-surface); font-size: var(--sc-small); }',
    '.fn-sums li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); }',
    '.fn-sums b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.fn-sums li[data-total="true"] { padding-block-start: var(--space-1); border-block-start: 1px solid var(--color-border); font-size: var(--sc-body); font-weight: 700; }',
    // Overlays (in the scene's layer): veil, side panel, dialog, toast, drawer.
    '.fn-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 48%, transparent); }',
    '.fn-veil[data-anim] { animation: fn-fade 0.2s ease-out; }',
    '@keyframes fn-fade { from { opacity: 0; } }',
    '@keyframes fn-in-plus { from { opacity: 0; transform: translateX(28px); } }',
    '@keyframes fn-in-minus { from { opacity: 0; transform: translateX(-28px); } }',
    '@keyframes fn-pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } }',
    '@keyframes fn-rise { from { opacity: 0; transform: translateY(10px); } }',
    '.fn-sheet { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(27rem, 100%); background: var(--color-background); border-inline-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); }',
    '.fn-sheet[data-anim] { animation: fn-in-plus 0.25s ease-out; }',
    '.scene[dir="rtl"] .fn-sheet[data-anim] { animation-name: fn-in-minus; }',
    '.fn-sheet-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.fn-sheet-bar h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.fn-sheet-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.fn-sheet-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--color-border); background: var(--color-surface); }',
    '.fn-sub { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.fn-facts { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.fn-facts li { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-1) var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.fn-facts li > span:first-child { color: var(--color-muted-text); }',
    '.fn-facts b { overflow-wrap: anywhere; }',
    '.fn-detail-amount { display: grid; gap: var(--space-1); }',
    '.fn-detail-amount .fn-big { font-size: var(--sc-h1); }',
    '.fn-receipt { display: grid; gap: var(--space-2); padding: var(--space-4); color: var(--color-neutral-900); background: var(--color-neutral-50); border: 1px solid var(--color-neutral-200); border-radius: var(--radius-sm); box-shadow: var(--shadow-md); font-size: var(--sc-small); }',
    '.fn-receipt[data-anim] { animation: fn-rise 0.3s ease-out; }',
    '.fn-receipt > strong { font-family: var(--font-heading); text-align: center; overflow-wrap: anywhere; }',
    '.fn-receipt > small { color: var(--color-neutral-600); text-align: center; overflow-wrap: anywhere; }',
    '.fn-receipt hr { inline-size: 100%; margin: 0; border: 0; border-block-start: 1px dashed var(--color-neutral-400); }',
    '.fn-receipt-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-2); }',
    '.fn-receipt-row b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.fn-receipt-row[data-total="true"] { font-size: var(--sc-body); font-weight: 700; }',
    '.fn-qr { display: grid; grid-template-columns: repeat(11, 1fr); justify-self: center; inline-size: 4.75rem; aspect-ratio: 1; padding: 4px; background: var(--color-neutral-50); border: 1px solid var(--color-neutral-300); }',
    '.fn-qr > span[data-on="true"] { background: var(--color-neutral-950); }',
    '.fn-upload { display: grid; gap: var(--space-2); padding: var(--space-3); border: 1px dashed var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.fn-upload .fn-meter > span { inline-size: 100%; animation: fn-fill 1.1s ease-out both; }',
    '.fn-noreceipt { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-3); border: 1px dashed var(--color-control-border); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.fn-doc { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); font-size: var(--sc-small); }',
    '.fn-doc-head { display: flex; flex-wrap: wrap; align-items: start; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.fn-doc-head > div { display: grid; min-inline-size: 0; }',
    '.fn-doc-head strong { font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.fn-doc-head small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.fn-doc table { inline-size: 100%; border-collapse: collapse; }',
    '.fn-doc th, .fn-doc td { padding-block: var(--space-1); padding-inline: 2px; text-align: start; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; vertical-align: top; }',
    '.fn-doc th { color: var(--color-muted-text); font-weight: 700; }',
    '.fn-doc th:not(:first-child), .fn-doc td:not(:first-child) { text-align: end; font-variant-numeric: tabular-nums; }',
    '.fn-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.fn-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(30rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.fn-modal[data-wide="true"] { inline-size: min(40rem, 100%); }',
    '.fn-modal[data-anim] { animation: fn-pop 0.22s ease-out; }',
    '.fn-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.fn-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.fn-modal-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.fn-toasts { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.fn-toast { pointer-events: auto; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.fn-toast[data-anim] { animation: fn-rise 0.25s ease-out; }',
    '.fn-toast > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.fn-toast .hw-icon { padding: 0; background: none; border: 0; }',
    '.fn-toast button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.fn-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: flex; flex-direction: column; gap: var(--space-4); inline-size: min(18rem, 86%); padding: var(--space-4) var(--space-3); overflow-y: auto; color: var(--color-neutral-100); background: color-mix(in srgb, var(--color-primary-950) 38%, var(--color-neutral-900)); box-shadow: var(--shadow-lg); }',
    '.fn-drawer[data-anim] { animation: fn-in-minus 0.25s ease-out; }',
    '.scene[dir="rtl"] .fn-drawer[data-anim] { animation-name: fn-in-plus; }',
    '.fn-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.fn-drawer .fn-iconbtn { color: var(--color-neutral-100); border-color: color-mix(in srgb, var(--color-neutral-50) 20%, transparent); }',
    // The page comes in (only when it changes, not on every redraw).
    '.fn-main[data-anim] > :not(.fn-bar) { animation: fn-rise 0.35s ease-out both; }',
    '.fn-main[data-anim] > :nth-child(3) { animation-delay: 0.04s; }',
    '.fn-main[data-anim] > :nth-child(4) { animation-delay: 0.08s; }',
    '.fn-main[data-anim] > :nth-child(5) { animation-delay: 0.12s; }',
    '.fn-main[data-anim] > :nth-child(n + 6) { animation-delay: 0.16s; }',
    '@container (min-width: 52rem) {',
    '  .fn-pair { grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr); }',
    '  .fn-pair[data-even="true"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
    '  .fn-hero { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); align-items: center; }',
    '}',
    '@container (max-width: 52rem) {',
    '  .fn-table [data-col="acct"], .fn-itable [data-col="issued"] { display: none; }',
    '}',
    // Rows turn into cards when the table has no room.
    '@container (max-width: 44rem) {',
    '  .fn-table thead { display: block; }',
    '  .fn-table thead tr { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); padding-block-end: var(--space-2); padding-inline: var(--space-3); }',
    '  .fn-table thead th { padding: 0; border: 0; }',
    '  .fn-table thead th[data-col="acct"], .fn-itable thead { display: none; }',
    '  .fn-table, .fn-table tbody { display: block; }',
    '  .fn-table tbody tr { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: "check desc amount" "check date date" "check cat cat"; align-items: center; gap: var(--space-1) var(--space-3); margin-block-end: var(--space-2); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '  .fn-table tbody td { padding: 0; border: 0; }',
    '  .fn-table td[data-col="check"] { grid-area: check; align-self: start; }',
    '  .fn-table td[data-col="desc"] { grid-area: desc; }',
    '  .fn-table td[data-col="amount"] { grid-area: amount; align-self: start; }',
    '  .fn-table td[data-col="date"] { grid-area: date; color: var(--color-muted-text); }',
    '  .fn-table td[data-col="cat"] { grid-area: cat; }',
    '  .fn-catsel { max-inline-size: 100%; }',
    '  .fn-itable tbody tr { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "num status" "client amount" "due act"; }',
    '  .fn-itable td[data-col="num"] { grid-area: num; }',
    '  .fn-itable td[data-col="client"] { grid-area: client; }',
    '  .fn-itable td[data-col="due"] { grid-area: due; color: var(--color-muted-text); }',
    '  .fn-itable td[data-col="amount"] { grid-area: amount; align-self: center; }',
    '  .fn-itable td[data-col="status"] { grid-area: status; text-align: end; }',
    '  .fn-itable td[data-col="act"] { grid-area: act; text-align: end; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .fn-app, .fn-app[data-folded="true"] { grid-template-columns: minmax(0, 1fr); min-block-size: 0; }',
    '  .fn-side { flex-direction: row; align-items: center; padding: var(--space-3); border-inline-end: 0; }',
    '  .fn-side > :not(.fn-brand) { display: none; }',
    '  .fn-app[data-folded="true"] .fn-side .fn-brand-text { display: grid; }',
    '  .fn-app[data-folded="true"] .fn-side .fn-brand { justify-content: start; }',
    '  .fn-main { gap: var(--space-4); padding: var(--space-3); }',
    '  .fn-search .fn-kbd, .fn-tools > .fn-iconbtn[data-k="gear"] { display: none; }',
    '  .fn-bar .fn-search { flex-basis: 8rem; }',
    '  .fn-hero { padding: var(--space-4); gap: var(--space-3); }',
    '  .fn-big { font-size: var(--sc-h1); }',
    '  .fn-field.fn-hero-acct { display: grid; }',
    '  .fn-kpis { grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); }',
    '  .fn-kpi { padding: var(--space-3); }',
    '  .fn-kpi strong, .hw-kpi-value { font-size: var(--sc-h3); }',
    '  .fn-panel { padding: var(--space-3); }',
    '  .fn-axis, .fn-canvas { block-size: 10rem; }',
    '  .fn-labels[data-n="9"] > span:nth-child(even) { visibility: hidden; }',
    '  .fn-cmp-row { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 0.9fr); }',
    '  .fn-cmp-row > [data-col="prev"] { display: none; }',
    '  .fn-line-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; }',
    '  .fn-line-row > :first-child { grid-column: 1 / -1; }',
    '  .fn-line-row > .fn-line-sum { grid-column: 1 / 3; }',
    '  .fn-line-row[data-head="true"] { display: none; }',
    '  .fn-modal { padding: var(--space-4); }',
    '}'
  ]
    .concat(catCss())
    .join('\n');

  function start() {
    return {
      page: 'overview',
      folded: false,
      drawer: false,
      pop: null,
      acct: 'all',
      month: NOW,
      show: [true, true],
      cat: null,
      q: '',
      ftype: 0,
      fcat: 'all',
      fdate: 0,
      sort: 'date',
      dir: -1,
      pageNo: 0,
      picked: [],
      catOf: {},
      removed: [],
      added: [],
      notes: {},
      receipts: {},
      uploading: null,
      tx: null,
      inv: null,
      dialog: null,
      errors: {},
      draft: null,
      budgets: {},
      editing: null,
      budgetDraft: '',
      paid: {},
      billsAdded: [],
      istatus: {},
      invAdded: [],
      itab: 0,
      invDraft: null,
      rperiod: 0,
      loading: false,
      exporting: false,
      stab: 0,
      settings: {
        currency: 0,
        fy: 0,
        name: null,
        vat: null,
        notify: [true, true, true, false, true],
        threshold: '5000'
      },
      setDraft: null,
      unread: [true, true, true, false],
      toast: null,
      toastN: 0,
      toastSeen: 0,
      undo: null,
      focus: null,
      opener: null,
      anim: 'page'
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  // Digits as typed in either script, «12,500» or «١٢٬٥٠٠» or «12.5»: a number, or NaN.
  function parseNum(str) {
    var s = String(str == null ? '' : str)
      .trim()
      .replace(/[٠-٩]/g, function (c) {
        return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));
      })
      .replace(/[۰-۹]/g, function (c) {
        return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
      })
      .replace(/[,٬\s]/g, '')
      .replace('٫', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
    return Number(s);
  }

  function niceTop(v) {
    if (!(v > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10));
    for (var i = 0; i < NICE.length; i++) if (NICE[i] * p >= v) return NICE[i] * p;
    return 10 * p;
  }

  function svg(tag, attrs, cls) {
    var n = document.createElementNS(NS, tag);
    if (cls) n.setAttribute('class', cls);
    if (attrs)
      Object.keys(attrs).forEach(function (k) {
        n.setAttribute(k, String(attrs[k]));
      });
    return n;
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var U = T.ui;
    var keyed = {};
    var anim = ctx.live ? S.anim : null;
    S.anim = null;
    var rate = RATES[S.settings.currency] || 1;
    var unit = T.cur[S.settings.currency] || T.cur[0];
    var still = true;
    try {
      still = !ctx.live || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      still = true;
    }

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
      var n = b('fn-iconbtn' + (cls ? ' ' + cls : ''), k, null, on, attrs);
      n.setAttribute('aria-label', label);
      n.setAttribute('title', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function primary(label, k, on) {
      var n = ctx.button(label);
      if (n.tagName === 'BUTTON') n.type = 'button';
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      return n;
    }
    function bdi(text) {
      return el('bdi', null, text);
    }
    // A sentence with values in it; a value may be a node (an invoice number in <bdi>, say).
    function rich(tag, cls, template, map) {
      var n = el(tag, cls);
      String(template)
        .split(/(\{[a-z]+\})/)
        .forEach(function (part) {
          var m = /^\{([a-z]+)\}$/.exec(part);
          if (m && Object.prototype.hasOwnProperty.call(map, m[1])) {
            var v = map[m[1]];
            n.appendChild(typeof v === 'object' && v && v.nodeType ? v : document.createTextNode(String(v)));
          } else if (part) n.appendChild(document.createTextNode(part));
        });
      return n;
    }
    function num(n, opts) {
      return ctx.num(n, opts);
    }
    // Amounts are kept in riyals; they show in the display currency.
    function shown(n) {
      return Math.round((n / rate) * 100) / 100;
    }
    // In riyals (the display currency 0) an amount is the identity's: ctx.money, the riyal sign or its words, in a
    // span (moneyText where only text fits: a label, a button's name); in dollars or dirhams the scene's own words.
    var riyals = !S.settings.currency;
    var PLAIN = { maximumFractionDigits: 2 };
    var SIGNED = { maximumFractionDigits: 2, signDisplay: 'exceptZero' };
    function moneyText(n, opts) {
      return riyals
        ? ctx.moneyText(shown(n), opts || PLAIN)
        : fill(T.money, { n: num(shown(n), opts || PLAIN), c: unit });
    }
    function signedText(n) {
      return moneyText(n, SIGNED);
    }
    function money(n, opts) {
      var box = el('span');
      if (riyals) box.appendChild(ctx.money(shown(n), opts || PLAIN));
      else box.textContent = moneyText(n, opts);
      return box;
    }
    function signed(n) {
      return money(n, SIGNED);
    }
    function hold(tag, cls, node) {
      var n = el(tag, cls);
      n.appendChild(node);
      return n;
    }
    function compact(n) {
      return ctx.compact(shown(n), { notation: 'compact', maximumFractionDigits: 1 });
    }
    function pct(n) {
      return num(n, { style: 'percent', maximumFractionDigits: 0 });
    }
    function monthName(m) {
      return T.months[(FIRST + m) % 12];
    }
    function shortMonth(m) {
      return T.short[(FIRST + m) % 12];
    }
    function yearOf(m) {
      return YEAR + Math.floor((FIRST + m) / 12);
    }
    function monthYear(m) {
      return fill(U.monthYear, { m: monthName(m), y: num(yearOf(m), { useGrouping: false }) });
    }
    // A day of month m in the identity's calendar (ctx.date), without the year or with it.
    function dayOf(m, d) {
      return new Date(yearOf(m), (FIRST + m) % 12, d);
    }
    function dated(m, d) {
      return ctx.date(dayOf(m, d), { day: 'numeric', month: 'long' });
    }
    function datedYear(m, d) {
      return ctx.date(dayOf(m, d));
    }
    function pill(tone, text) {
      var p = el('span', 'fn-pill', text);
      if (tone) p.setAttribute('data-tone', tone);
      return p;
    }
    function meter(share, tone) {
      var m = el('span', 'fn-meter');
      if (tone) m.setAttribute('data-tone', tone);
      var f = el('span');
      f.style.inlineSize = Math.max(0, Math.min(100, share * 100)).toFixed(1) + '%';
      m.appendChild(f);
      return m;
    }
    function tick(k, on, label, click) {
      var n = b('fn-box', k, null, click, { role: 'checkbox', 'aria-checked': String(on), 'aria-label': label });
      if (on === true) n.appendChild(ctx.icon('check'));
      return n;
    }
    function toggle(k, on, label, click) {
      return b('fn-switch', k, null, click, { role: 'switch', 'aria-checked': String(on), 'aria-label': label });
    }
    function seg(items, current, kp, pick, label) {
      var g = el('div', 'fn-seg');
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
      var t = el('div', 'fn-tabs');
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
        if (counts) tb.appendChild(el('small', null, num(counts[i])));
        t.appendChild(tb);
      });
      return t;
    }
    function field(label, control, error, hint) {
      var f = el('div', 'fn-field');
      var id = 'fn-f-' + control.getAttribute('data-k');
      var l = el('label', null, label);
      l.setAttribute('for', id);
      control.id = id;
      f.appendChild(l);
      f.appendChild(control);
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'fn-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      } else if (hint) {
        var h = el('span', 'fn-hint', hint);
        h.id = id + '-h';
        control.setAttribute('aria-describedby', h.id);
        f.appendChild(h);
      }
      return f;
    }
    function input(k, value, onInput, type, ltr) {
      var n = el('input', 'fn-input');
      n.type = type || 'text';
      n.value = value == null ? '' : value;
      n.setAttribute('data-k', k);
      keyed[k] = n;
      if (ltr) n.setAttribute('dir', 'ltr');
      if (onInput)
        n.addEventListener('input', function () {
          onInput(n.value);
        });
      return n;
    }
    // options: [[value, label]] or [[groupLabel, [[value, label]]]] when grouped.
    function select(k, options, current, onChange, cls, grouped) {
      var s = el('select', cls || 'fn-input');
      s.setAttribute('data-k', k);
      keyed[k] = s;
      function opt(parent, o) {
        var op = el('option', null, o[1]);
        op.value = String(o[0]);
        if (String(o[0]) === String(current)) op.selected = true;
        parent.appendChild(op);
      }
      options.forEach(function (o) {
        if (grouped) {
          var g = el('optgroup');
          g.label = o[0];
          o[1].forEach(function (x) {
            opt(g, x);
          });
          s.appendChild(g);
        } else opt(s, o);
      });
      s.value = String(current);
      s.addEventListener('change', function () {
        onChange(s.value);
      });
      return s;
    }
    function panel(title, sub, extra) {
      var p = el('section', 'fn-panel');
      var h = el('div', 'fn-panel-head');
      var t = el('div');
      t.appendChild(el('h3', null, title));
      if (sub) t.appendChild(el('small', null, sub));
      h.appendChild(t);
      if (extra) h.appendChild(extra);
      p.appendChild(h);
      return p;
    }
    function heading(title, lead, actions) {
      var top = el('div', 'fn-top');
      var h = el('div');
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(el('p', null, lead));
      top.appendChild(h);
      if (actions) top.appendChild(actions);
      return top;
    }
    // A change against the month before, as the chart style marks it (ctx.delta); a fall is good news for costs.
    function delta(now, before, upIsGood) {
      if (!before) {
        var d = el('span', 'fn-delta');
        d.appendChild(el('span', null, U.none));
        return d;
      }
      var r = (now - before) / Math.abs(before);
      return ctx.delta(Math.abs(r) < 0.0005 ? 0 : Math.round(r * 1000) / 10, { inverse: !upIsGood });
    }

    /* ---------- the data as it stands ---------- */

    function txList() {
      return BASE.concat(S.added)
        .filter(function (t) {
          return S.removed.indexOf(t.id) === -1;
        })
        .map(function (t) {
          return S.catOf[t.id] ? Object.assign({}, t, { cat: S.catOf[t.id] }) : t;
        });
    }
    var all = txList();
    function payee(t) {
      if (t.t != null) return t.t;
      if (t.c != null) return T.clients[t.c];
      return T.payees[t.p] || '';
    }
    function touches(t, a) {
      return a === 'all' || t.acct === a || t.to === a;
    }
    function effect(t, a) {
      if (a === 'all') return t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0;
      var e = 0;
      if (t.acct === a) e += t.type === 'income' ? t.amount : -t.amount;
      if (t.to === a) e += t.amount;
      return e;
    }
    function startBalance(a) {
      return a === 'all' ? START.current + START.savings + START.card : START[a];
    }
    function balanceAt(a, m, d) {
      return all.reduce(function (s, t) {
        return t.m < m || (t.m === m && t.d <= d) ? s + effect(t, a) : s;
      }, startBalance(a));
    }
    function flows(a) {
      var inc = [0, 0, 0, 0, 0, 0];
      var exp = [0, 0, 0, 0, 0, 0];
      var net = [0, 0, 0, 0, 0, 0];
      all.forEach(function (t) {
        if (a !== 'all' && t.acct !== a && t.to !== a) return;
        if (t.type === 'income' && (a === 'all' || t.acct === a)) inc[t.m] += t.amount;
        if (t.type === 'expense' && (a === 'all' || t.acct === a)) exp[t.m] += t.amount;
        net[t.m] += effect(t, a);
      });
      return { inc: inc, exp: exp, net: net };
    }
    function byCat(months, a) {
      var out = {};
      EXP.concat(INC).forEach(function (c) {
        out[c] = 0;
      });
      all.forEach(function (t) {
        if (months.indexOf(t.m) === -1 || t.type === 'transfer') return;
        if (a !== 'all' && t.acct !== a) return;
        out[t.cat] = (out[t.cat] || 0) + t.amount;
      });
      return out;
    }
    function budgetOf(c) {
      return S.budgets[c] != null ? S.budgets[c] : BUDGETS[c];
    }
    function budgetRows(m) {
      var spent = byCat([m], 'all');
      return EXP.map(function (c) {
        var bud = budgetOf(c);
        var r = bud ? spent[c] / bud : 0;
        return { c: c, b: bud, s: spent[c], r: r, tone: r > 1 ? 'over' : r >= 0.8 ? 'near' : 'ok' };
      });
    }
    function billList() {
      return BILLS.map(function (x, i) {
        return { i: i, p: x[0], t: null, amount: x[1], acct: x[2], cat: x[3], m: x[4], d: x[5], label: T.bills[i] };
      }).concat(
        S.billsAdded.map(function (x, j) {
          return {
            i: BILLS.length + j,
            p: null,
            t: x.t,
            amount: x.amount,
            acct: x.acct,
            cat: x.cat,
            m: 6,
            d: x.d,
            label: null
          };
        })
      );
    }
    function billName(i) {
      var x = billList()[i];
      return x ? (x.t != null ? x.t : T.payees[x.p]) : '';
    }
    function invoiceList() {
      var I = T.invoices;
      var list = INVOICES.map(function (r) {
        return {
          n: r[0],
          c: r[1],
          issued: r[2],
          due: r[3],
          lines: r[4].map(function (l) {
            return { d: I.services[l[0]], q: l[1], p: PRICES[l[0]] };
          }),
          status: S.istatus[r[0]] || r[5]
        };
      }).concat(
        S.invAdded.map(function (v) {
          return {
            n: v.n,
            c: v.c,
            issued: [NOW, TODAY],
            due: v.due,
            lines: v.lines,
            status: S.istatus[v.n] || v.status
          };
        })
      );
      list.forEach(function (v) {
        v.sub = v.lines.reduce(function (s, l) {
          return s + l.q * l.p;
        }, 0);
        v.vat = Math.round(v.sub * VAT * 100) / 100;
        v.total = v.sub + v.vat;
      });
      return list.sort(function (x, y) {
        return y.n - x.n;
      });
    }
    var invoices = invoiceList();
    var F = flows(S.acct);
    function nextId() {
      return (
        S.added.reduce(function (mx, t) {
          return Math.max(mx, t.id);
        }, 999) + 1
      );
    }
    function hasReceipt(t) {
      return !!(t.receipt || S.receipts[t.id]);
    }
    function invNo(n) {
      return bdi('INV-' + n);
    }

    /* ---------- state changes ---------- */

    function toast(key, vals, undo) {
      var id = S.toastN + 1;
      ctx.set({ toast: { k: key, v: vals || {}, id: id, undo: !!undo }, toastN: id });
      ctx.later(5000, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    function go(page, patch) {
      var p = {
        page: page,
        pop: null,
        drawer: false,
        tx: null,
        inv: null,
        dialog: null,
        picked: [],
        editing: null,
        errors: {},
        anim: 'page'
      };
      if (patch)
        Object.keys(patch).forEach(function (k) {
          p[k] = patch[k];
        });
      ctx.set(p);
      ctx.reveal(0);
    }
    function openLayer(patch, focusK, opener, kind) {
      patch.focus = focusK;
      patch.opener = opener || null;
      patch.pop = null;
      patch.anim = kind || 'layer';
      ctx.set(patch);
    }
    function closeLayer(patch) {
      patch = patch || {};
      patch.focus = S.opener;
      ctx.set(patch);
    }
    function closeTop() {
      if (S.dialog) {
        closeLayer({ dialog: null, errors: {} });
        return true;
      }
      if (S.tx != null || S.inv != null) {
        closeLayer({ tx: null, inv: null });
        return true;
      }
      if (S.editing) {
        ctx.set({ editing: null, errors: {}, focus: 'bedit-' + S.editing });
        return true;
      }
      if (S.pop || S.drawer) {
        ctx.set({ pop: null, drawer: false, focus: S.pop ? 'pop-' + S.pop : 'fold' });
        return true;
      }
      return false;
    }
    function onKey(e) {
      if (e.key === 'Escape' && closeTop()) e.preventDefault();
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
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
    function focusLater() {
      if (!S.focus || !ctx.live) return;
      var want = S.focus;
      var layer = ctx.layer;
      Promise.resolve().then(function () {
        if (!layer.isConnected || S.focus !== want) return;
        S.focus = null;
        var n = layer.getRootNode().querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: true });
      });
    }
    function undoNow() {
      var u = S.undo;
      if (!u) return;
      ctx.set(function (s) {
        if (u.restore)
          s.removed = s.removed.filter(function (id) {
            return u.restore.indexOf(id) === -1;
          });
        if (u.drop)
          s.added = s.added.filter(function (t) {
            return u.drop.indexOf(t.id) === -1;
          });
        if (u.bill != null) {
          s.paid = Object.assign({}, s.paid);
          delete s.paid[u.bill];
        }
        s.undo = null;
        s.toast = null;
      });
    }
    function removeTx(ids, one) {
      ctx.set(function (s) {
        s.removed = s.removed.concat(ids);
        s.picked = [];
        s.tx = null;
        s.undo = { restore: ids };
        s.focus = one ? (s.page === 'transactions' ? 'tx-q' : 'add-tx') : 'tx-q';
      });
      toast(one ? 'removedOne' : 'removed', { n: ids.length }, true);
    }
    function setCat(id, c) {
      ctx.set(function (s) {
        s.catOf = Object.assign({}, s.catOf);
        s.catOf[id] = c;
      });
      toast('recat', { c: c });
    }
    function pickAcct(a) {
      ctx.set({ acct: a, pageNo: 0, picked: [], cat: null, drawer: false, tx: null });
    }
    function setMonth(m) {
      if (m < 0 || m > NOW) return;
      ctx.set({ month: m, pageNo: 0, picked: [], pop: null, editing: null });
    }
    function pay(x) {
      var id = nextId();
      var t = { id: id, m: NOW, d: TODAY, type: 'expense', cat: x.cat, acct: x.acct, amount: x.amount, bill: x.i };
      if (x.t != null) t.t = x.t;
      else t.p = x.p;
      var after = balanceAt(x.acct, NOW, TODAY) - x.amount;
      ctx.set(function (s) {
        s.added = s.added.concat([t]);
        s.paid = Object.assign({}, s.paid);
        s.paid[x.i] = id;
        s.undo = { drop: [id], bill: x.i };
        var nextBill = billList().filter(function (y) {
          return y.i !== x.i && !Object.prototype.hasOwnProperty.call(s.paid, y.i);
        })[0];
        s.focus = nextBill ? 'pay-' + nextBill.i : 'add-tx';
      });
      toast('paid', { p: x.i, b: after }, true);
    }
    function openAdd(opener) {
      openLayer(
        {
          dialog: 'add',
          errors: {},
          draft: {
            kind: 0,
            amount: '',
            payee: '',
            cat: 'supplies',
            date: YEAR + '-11-30',
            acct: S.acct === 'all' ? 'current' : S.acct,
            recurring: false
          }
        },
        'add-amount',
        opener,
        'dialog'
      );
    }
    function openInvoiceDialog(opener) {
      openLayer(
        { dialog: 'invoice', errors: {}, invDraft: { c: -1, due: 2, lines: [{ d: '', q: '1', p: '' }] } },
        'inv-client',
        opener,
        'dialog'
      );
    }
    function moveToSavings() {
      var id = nextId();
      ctx.set(function (s) {
        s.added = s.added.concat([
          {
            id: id,
            m: NOW,
            d: TODAY,
            type: 'transfer',
            cat: 'transfer',
            acct: 'current',
            to: 'savings',
            amount: 5000,
            p: 'toSavings'
          }
        ]);
        s.undo = { drop: [id] };
      });
      toast('moved', { b: 5000 }, true);
    }
    function markPaid(v) {
      var id = nextId();
      ctx.set(function (s) {
        s.istatus = Object.assign({}, s.istatus);
        s.istatus[v.n] = 'paid';
        s.added = s.added.concat([
          { id: id, m: NOW, d: TODAY, type: 'income', cat: 'sales', acct: 'current', amount: v.total, c: v.c, inv: v.n }
        ]);
        s.focus = s.inv != null ? 'inv-pdf' : 'inv-open-' + v.n;
      });
      toast('markedPaid', { i: v.n });
    }
    function sendInvoice(v) {
      ctx.set(function (s) {
        s.istatus = Object.assign({}, s.istatus);
        s.istatus[v.n] = 'sent';
        s.focus = s.inv != null ? 'inv-pdf' : 'inv-open-' + v.n;
      });
      toast('sent', { i: v.n });
    }
    // Fiscal years: the first month of the one that holds month m (months counted from January 2026).
    function fiscalStart(m, fy) {
      var abs = FIRST + m;
      return abs - ((((abs - fy) % 12) + 12) % 12);
    }
    function absLabel(abs, last) {
      var y = YEAR + Math.floor(abs / 12);
      var mi = ((abs % 12) + 12) % 12;
      var d = last ? new Date(y, mi + 1, 0).getDate() : 1;
      return ctx.date(new Date(y, mi, d));
    }
    function fiscalParts(fy) {
      var a = fiscalStart(NOW, fy);
      return [absLabel(a, false), absLabel(a + 11, true)];
    }
    function fiscalLabel(fy) {
      var p = fiscalParts(fy);
      return fill(U.period, { a: p[0], b: p[1] });
    }
    ctx.layer.addEventListener('keydown', onKey);

    /* ---------- the frame: side menu and header ---------- */

    var root = el('div', 'fn-app');
    if (S.folded) root.setAttribute('data-folded', 'true');
    root.addEventListener('keydown', onKey);
    root.addEventListener('click', function (e) {
      if (S.pop && !e.target.closest('[data-pop]')) ctx.set({ pop: null });
    });

    var PAGES = ['overview', 'transactions', 'budgets', 'invoices', 'reports', 'settings'];
    var ICONS = {
      overview: 'home',
      transactions: 'menu',
      budgets: 'clock',
      invoices: 'check',
      reports: 'search',
      settings: 'settings'
    };
    var overdueCount = invoices.filter(function (v) {
      return v.status === 'overdue';
    }).length;
    var businessName = S.settings.name == null ? ctx.brand : S.settings.name;

    function brand() {
      var br = el('div', 'fn-brand');
      // The letter is drawn by the style: the identity's name is the user's own text, in any language.
      var mk = el('span', 'fn-mark');
      mk.setAttribute(
        'data-l',
        String(businessName || '')
          .trim()
          .charAt(0) || '•'
      );
      mk.setAttribute('aria-hidden', 'true');
      br.appendChild(mk);
      var tx = el('span', 'fn-brand-text');
      tx.appendChild(el('strong', null, businessName));
      tx.appendChild(el('small', null, T.business));
      br.appendChild(tx);
      return br;
    }
    function accountList(prefix, inDrawer) {
      var g = el('div', 'fn-group');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', T.sections[0]);
      ACCOUNTS.forEach(function (a) {
        var A = T.accounts[a];
        var bal = balanceAt(a, NOW, TODAY);
        var btn = b(
          'fn-acct',
          prefix + a,
          null,
          function () {
            pickAcct(a);
          },
          { 'aria-pressed': String(S.acct === a), 'data-a': a }
        );
        if (S.folded && !inDrawer) {
          btn.setAttribute('aria-label', A[0] + ': ' + moneyText(bal));
          btn.setAttribute('title', A[0]);
        }
        var chip = el('span', 'fn-chip', A[2]);
        chip.setAttribute('aria-hidden', 'true');
        btn.appendChild(chip);
        var nm = el('span', 'fn-acct-name', A[0] + (a === 'all' ? '' : ' '));
        if (a !== 'all') nm.appendChild(bdi(A[1]));
        btn.appendChild(nm);
        btn.appendChild(hold('span', 'fn-acct-sum', money(bal)));
        g.appendChild(btn);
      });
      return g;
    }
    function nav(prefix, inDrawer) {
      var g = el('div', 'fn-group');
      PAGES.forEach(function (p) {
        var item = b('fn-item', prefix + p, null, function () {
          go(p);
        });
        if (S.page === p) item.setAttribute('aria-current', 'page');
        if (S.folded && !inDrawer) {
          item.setAttribute('aria-label', T.pages[p]);
          item.setAttribute('title', T.pages[p]);
        }
        item.appendChild(ctx.icon(ICONS[p]));
        item.appendChild(el('span', 'fn-item-label', T.pages[p]));
        if (p === 'invoices' && overdueCount) {
          var c = el('span', 'fn-count', num(overdueCount));
          c.setAttribute('aria-hidden', 'true');
          item.appendChild(c);
        }
        g.appendChild(item);
      });
      return g;
    }
    function fyBox() {
      var f = el('div', 'fn-fy');
      f.appendChild(el('strong', null, T.fiscal));
      f.appendChild(el('small', null, fiscalLabel(S.settings.fy)));
      return f;
    }

    var side = el('nav', 'fn-side');
    side.setAttribute('aria-label', T.sections[1]);
    side.appendChild(brand());
    var accTitle = el('p', 'fn-side-title', T.sections[0]);
    accTitle.setAttribute('aria-hidden', 'true');
    var accWrap = el('div', 'fn-group');
    accWrap.appendChild(accTitle);
    accWrap.appendChild(accountList('acct-', false));
    side.appendChild(accWrap);
    var navWrap = el('div', 'fn-group');
    var navTitle = el('p', 'fn-side-title', T.sections[1]);
    navTitle.setAttribute('aria-hidden', 'true');
    navWrap.appendChild(navTitle);
    navWrap.appendChild(nav('nav-', false));
    side.appendChild(navWrap);
    side.appendChild(fyBox());
    root.appendChild(side);

    var main = el('main', 'fn-main');
    if (anim === 'page') main.setAttribute('data-anim', '');
    var bar = el('div', 'fn-bar');
    bar.appendChild(
      ib(
        '',
        'fold',
        'menu',
        U.fold,
        function () {
          // A narrow preview opens the menu as a drawer; a wide one folds it to its icons.
          if (root.getBoundingClientRect().width < 34 * 16)
            openLayer({ drawer: true }, 'drawer-' + S.page, 'fold', 'drawer');
          else ctx.set({ folded: !S.folded });
        },
        { 'aria-expanded': String(S.drawer || !S.folded) }
      )
    );
    var search = el('label', 'fn-search');
    search.appendChild(ctx.icon('search'));
    var q = el('input');
    q.type = 'search';
    q.value = S.q;
    q.placeholder = U.search;
    q.setAttribute('aria-label', U.search);
    q.setAttribute('data-k', 'search');
    keyed.search = q;
    q.addEventListener('input', function () {
      var p = { q: q.value, page: 'transactions', fdate: 2, pageNo: 0, picked: [], tx: null, inv: null };
      if (S.page !== 'transactions') p.anim = 'page';
      ctx.set(p);
    });
    search.appendChild(q);
    var kbd = el('span', 'fn-kbd', U.keys);
    kbd.setAttribute('dir', 'ltr');
    kbd.setAttribute('aria-hidden', 'true');
    search.appendChild(kbd);
    bar.appendChild(search);

    // The month picker: the keys step a month; the name opens the six months.
    var mp = el('div', 'fn-monthpick');
    mp.setAttribute('role', 'group');
    mp.setAttribute('aria-label', U.month);
    mp.setAttribute('data-pop', 'month');
    var prevM = b(
      'fn-step fn-back',
      'month-prev',
      null,
      function () {
        setMonth(S.month - 1);
      },
      { 'aria-label': U.prevMonth, title: U.prevMonth }
    );
    prevM.appendChild(ctx.icon('chevron'));
    prevM.disabled = S.month <= 0;
    mp.appendChild(prevM);
    mp.appendChild(
      b(
        'fn-mlabel',
        'pop-month',
        monthYear(S.month),
        function () {
          ctx.set({ pop: S.pop === 'month' ? null : 'month', anim: 'pop' });
        },
        {
          'aria-expanded': String(S.pop === 'month'),
          'aria-haspopup': 'true',
          'aria-label': U.pickMonth + ': ' + monthYear(S.month)
        }
      )
    );
    var nextM = b(
      'fn-step',
      'month-next',
      null,
      function () {
        setMonth(S.month + 1);
      },
      { 'aria-label': U.nextMonth, title: U.nextMonth }
    );
    nextM.appendChild(ctx.icon('chevron'));
    nextM.disabled = S.month >= NOW;
    mp.appendChild(nextM);
    bar.appendChild(mp);
    if (S.pop === 'month') {
      var mpop = el('div', 'fn-pop');
      mpop.setAttribute('data-at', 'start');
      mpop.setAttribute('data-pop', 'month');
      mpop.setAttribute('role', 'dialog');
      mpop.setAttribute('aria-label', U.pickMonth);
      if (anim === 'pop') mpop.setAttribute('data-anim', '');
      var mg = el('div', 'fn-mgrid');
      for (var mi = 0; mi <= NOW; mi++)
        (function (m) {
          var mb = b(
            null,
            'mo-' + m,
            null,
            function () {
              setMonth(m);
              ctx.set({ focus: 'pop-month' });
            },
            { 'aria-pressed': String(S.month === m) }
          );
          mb.appendChild(el('span', null, shortMonth(m)));
          mb.appendChild(el('small', null, num(yearOf(m), { useGrouping: false })));
          mg.appendChild(mb);
        })(mi);
      mpop.appendChild(mg);
      bar.appendChild(mpop);
    }

    var tools = el('div', 'fn-tools');
    var unread = S.unread.filter(Boolean).length;
    var bellWrap = el('div');
    bellWrap.setAttribute('data-pop', 'alerts');
    var bell = ib(
      '',
      'pop-alerts',
      'bell',
      U.alerts,
      function () {
        ctx.set({ pop: S.pop === 'alerts' ? null : 'alerts', anim: 'pop' });
      },
      { 'aria-expanded': String(S.pop === 'alerts'), 'aria-haspopup': 'true' }
    );
    if (unread) {
      var dot = el('span', 'fn-badge', num(unread));
      dot.setAttribute('aria-hidden', 'true');
      bell.appendChild(dot);
    }
    bellWrap.appendChild(bell);
    tools.appendChild(bellWrap);
    tools.appendChild(
      ib('', 'gear', 'settings', T.pages.settings, function () {
        go('settings');
      })
    );
    var meWrap = el('div');
    meWrap.setAttribute('data-pop', 'me');
    var meBtn = b(
      'fn-me-btn',
      'pop-me',
      null,
      function () {
        ctx.set({ pop: S.pop === 'me' ? null : 'me', anim: 'pop' });
      },
      { 'aria-label': U.account, 'aria-expanded': String(S.pop === 'me'), 'aria-haspopup': 'true' }
    );
    var av = el('span', 'fn-avatar', T.me[2]);
    av.setAttribute('aria-hidden', 'true');
    meBtn.appendChild(av);
    meWrap.appendChild(meBtn);
    tools.appendChild(meWrap);
    bar.appendChild(tools);

    if (S.pop === 'alerts') {
      var pop = el('div', 'fn-pop');
      pop.setAttribute('data-pop', 'alerts');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', U.alerts);
      if (anim === 'pop') pop.setAttribute('data-anim', '');
      var ph = el('div', 'fn-pop-head');
      ph.appendChild(el('strong', null, U.alerts));
      if (unread)
        ph.appendChild(
          b(null, 'mark-read', U.markRead, function () {
            ctx.set({ unread: [false, false, false, false], focus: 'pop-alerts' });
          })
        );
      pop.appendChild(ph);
      T.alerts.forEach(function (a, i) {
        var item = b('fn-pop-item', 'alert-' + i, null, function () {
          var read = S.unread.slice();
          read[i] = false;
          if (i === 0) {
            go('overview', { unread: read });
            ctx.reveal('[data-sec="bills"]');
          } else if (i === 1) go('budgets', { unread: read });
          else if (i === 2) go('invoices', { unread: read, itab: 4 });
          else {
            var last = all
              .filter(function (t) {
                return t.c === 2;
              })
              .sort(function (x, y) {
                return y.m * 100 + y.d - (x.m * 100 + x.d);
              })[0];
            go('transactions', { unread: read, q: '', ftype: 0, fcat: 'all', fdate: 2, acct: 'all' });
            if (last) openLayer({ tx: last.id }, 'panel-close', 'nav-transactions', 'panel');
          }
        });
        if (!S.unread[i]) item.setAttribute('data-read', 'true');
        item.appendChild(el('span', 'fn-unread'));
        var tx = el('span');
        tx.appendChild(rich('span', null, a[0], { n: invNo(1045) }));
        tx.appendChild(el('small', null, a[1]));
        item.appendChild(tx);
        pop.appendChild(item);
      });
      bar.appendChild(pop);
    }
    if (S.pop === 'me') {
      var mm = el('div', 'fn-pop');
      mm.setAttribute('data-pop', 'me');
      mm.setAttribute('role', 'menu');
      mm.setAttribute('aria-label', U.account);
      if (anim === 'pop') mm.setAttribute('data-anim', '');
      var who = el('div', 'fn-pop-who');
      var av2 = el('span', 'fn-avatar', T.me[2]);
      av2.setAttribute('aria-hidden', 'true');
      who.appendChild(av2);
      var whoT = el('span');
      whoT.appendChild(el('strong', null, T.me[0]));
      whoT.appendChild(el('small', null, T.me[1]));
      var mail = el('small');
      mail.appendChild(bdi(T.me[3]));
      whoT.appendChild(mail);
      who.appendChild(whoT);
      mm.appendChild(who);
      mm.appendChild(el('hr'));
      [
        [
          'settings',
          U.settings,
          function () {
            go('settings');
          }
        ],
        [
          'user',
          U.invite,
          function () {
            ctx.set({ pop: null, focus: 'pop-me' });
            toast('invited');
          }
        ],
        [
          'bell',
          U.help,
          function () {
            ctx.set({ pop: null, focus: 'pop-me' });
            toast('help');
          }
        ]
      ].forEach(function (m, i) {
        var it = b('fn-pop-item', 'me-' + i, null, m[2], { role: 'menuitem' });
        it.appendChild(ctx.icon(m[0]));
        it.appendChild(el('span', null, m[1]));
        mm.appendChild(it);
      });
      bar.appendChild(mm);
    }
    main.appendChild(bar);

    /* ---------- shared pieces of the pages ---------- */

    function shownValue(t) {
      if (S.acct === 'all') return t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0;
      return effect(t, S.acct);
    }
    function amountNode(t) {
      var v = shownValue(t);
      var plain = S.acct === 'all' && t.type === 'transfer';
      var n = hold('span', 'fn-amt', plain ? money(t.amount) : signed(v));
      n.setAttribute('data-tone', plain ? 'transfer' : v > 0 ? 'income' : 'expense');
      return n;
    }
    function calBox(m, d) {
      var c = el('span', 'fn-cal');
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(el('b', null, num(d)));
      c.appendChild(el('small', null, shortMonth(m)));
      return c;
    }
    function byDate(x, y) {
      return y.m * 100 + y.d - (x.m * 100 + x.d) || y.id - x.id;
    }
    function catOptions(type) {
      return (type === 'income' ? INC : EXP).map(function (c) {
        return [c, T.cats[c]];
      });
    }
    function catSelect(t, k) {
      if (t.type === 'transfer') return pill(null, T.types.transfer);
      var s = select(
        k,
        catOptions(t.type),
        t.cat,
        function (v) {
          setCat(t.id, v);
        },
        'fn-catsel'
      );
      s.setAttribute('aria-label', fill(T.tx.catOf, { p: payee(t) }));
      return s;
    }
    function budgetRow(row, editable) {
      var B = T.budgets;
      var li = el('li', 'fn-brow');
      li.setAttribute('data-c', row.c);
      var name = el('span', 'fn-brow-name');
      var dt = el('span', 'fn-dot');
      dt.setAttribute('data-c', row.c);
      name.appendChild(dt);
      name.appendChild(el('span', null, T.cats[row.c]));
      li.appendChild(name);
      li.appendChild(rich('span', 'fn-num', B.spent, { s: money(row.s), b: money(row.b) }));
      li.appendChild(meter(row.r, row.tone));
      if (editable && S.editing === row.c) {
        var ed = el('div', 'fn-bedit');
        var inp = input('bin-' + row.c, S.budgetDraft, function (v) {
          ctx.keep({ budgetDraft: v });
        });
        inp.setAttribute('inputmode', 'decimal');
        var save = function () {
          var v = parseNum(S.budgetDraft);
          if (!(v > 0)) return ctx.set({ errors: { budget: true }, focus: 'bin-' + row.c });
          ctx.set(function (s) {
            s.budgets = Object.assign({}, s.budgets);
            s.budgets[row.c] = Math.round(v * rate);
            s.editing = null;
            s.errors = {};
            s.focus = 'bedit-' + row.c;
          });
          toast('budget', { c: row.c });
        };
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            save();
          }
        });
        ed.appendChild(field(fill(B.amount, { c: T.cats[row.c], u: unit }), inp, S.errors.budget ? U.badAmount : null));
        var ea = el('div', 'fn-actions');
        ea.appendChild(
          b('fn-alt', 'bcancel-' + row.c, U.cancel, function () {
            ctx.set({ editing: null, errors: {}, focus: 'bedit-' + row.c });
          })
        );
        ea.appendChild(primary(U.save, 'bsave-' + row.c, save));
        ed.appendChild(ea);
        li.appendChild(ed);
        return li;
      }
      var foot = el('div', 'fn-brow-foot');
      var w = el('span', 'fn-warn');
      w.setAttribute('data-tone', row.tone);
      w.setAttribute('data-k', 'bstate-' + row.c);
      if (row.tone !== 'ok') {
        var bang = el('span', 'fn-bang');
        bang.setAttribute('aria-hidden', 'true');
        w.appendChild(bang);
      }
      w.appendChild(
        rich('span', null, row.tone === 'over' ? B.over : row.tone === 'near' ? B.near : B.ok, {
          n: money(row.s - row.b)
        })
      );
      foot.appendChild(w);
      if (row.tone !== 'over') foot.appendChild(rich('span', 'fn-num', B.left, { n: money(row.b - row.s) }));
      if (editable) {
        var eb = b(
          'fn-alt',
          'bedit-' + row.c,
          U.edit,
          function () {
            ctx.set({
              editing: row.c,
              errors: {},
              budgetDraft: String(Math.round(shown(row.b))),
              focus: 'bin-' + row.c
            });
          },
          { 'data-size': 'sm', 'aria-label': fill(B.edit, { c: T.cats[row.c] }) }
        );
        foot.appendChild(eb);
      }
      li.appendChild(foot);
      return li;
    }

    /* ---------- the overview ---------- */

    function countUp(node, value, format) {
      if (still) return;
      var t0 = null;
      node.textContent = format(0);
      function step(ts) {
        if (t0 === null) t0 = ts;
        else if (!node.isConnected) return;
        var p = Math.min(1, (ts - t0) / 550);
        node.textContent = format(value * (1 - Math.pow(1 - p, 3)));
        if (p < 1) window.requestAnimationFrame(step);
        else node.textContent = format(value);
      }
      window.requestAnimationFrame(step);
    }

    function hero() {
      var O = T.overview;
      var a = S.acct;
      var m = S.month;
      var end = DAYS[m];
      var bal = balanceAt(a, m, end);
      var before = m > 0 ? balanceAt(a, m - 1, DAYS[m - 1]) : startBalance(a);
      var card = a === 'card';
      var h = el('section', 'fn-hero');
      h.setAttribute('aria-label', T.accounts[a][0]);
      var info = el('div', 'fn-hero-info');
      var lab = el('div', 'fn-hero-label');
      lab.appendChild(el('strong', null, T.accounts[a][0]));
      if (a !== 'all') lab.appendChild(bdi(T.accounts[a][1]));
      lab.appendChild(el('span', null, fill(card ? O.owed : O.balance, { d: datedYear(m, end) })));
      info.appendChild(lab);
      var shownBal = card ? -bal : bal;
      var big = hold('p', 'fn-big', money(shownBal));
      big.setAttribute('data-k', 'balance');
      // The balance counts up in its number (the riyal sign or the unit's words stay beside it).
      var bigN = big.querySelector('.hw-money-n');
      if (anim === 'page')
        countUp(bigN || big.firstChild, shownBal, function (v) {
          return bigN ? num(shown(Math.round(v)), PLAIN) : moneyText(Math.round(v));
        });
      info.appendChild(big);
      var change = bal - before;
      var dl = el('span', 'fn-delta');
      var dmark = ctx.deltaText(change >= 0 ? 1 : -1);
      if (dmark.colored) dl.setAttribute('data-tone', change >= 0 ? 'up' : 'down');
      var dlv = el('span', null, dmark.arrow ? dmark.arrow + ' ' : '');
      dlv.appendChild(signed(change));
      dl.appendChild(dlv);
      dl.appendChild(el('small', null, O.change));
      info.appendChild(dl);
      var fl = el('div', 'fn-flows');
      [
        [O.inflow, F.inc[m]],
        [O.outflow, F.exp[m]]
      ].forEach(function (f) {
        var c = el('span', 'fn-flow');
        c.appendChild(el('span', null, f[0]));
        c.appendChild(hold('b', null, money(f[1])));
        fl.appendChild(c);
      });
      info.appendChild(fl);
      if (card) {
        var used = Math.max(0, -bal);
        var lim = el('div', 'fn-limit');
        lim.appendChild(rich('span', null, O.limit, { u: money(used), l: money(CARD_LIMIT) }));
        lim.appendChild(meter(used / CARD_LIMIT, used / CARD_LIMIT > 0.8 ? 'near' : null));
        info.appendChild(lim);
      }
      var hs = select(
        'hero-acct',
        ACCOUNTS.map(function (x) {
          return [x, T.accounts[x][0]];
        }),
        a,
        function (v) {
          pickAcct(v);
        }
      );
      var hf = field(U.accountLabel, hs);
      hf.classList.add('fn-hero-acct');
      info.appendChild(hf);
      h.appendChild(info);

      // The trend: the balance week by week over the six months; the chosen month is shaded.
      var pts = [startBalance(a)];
      for (var mm = 0; mm < 6; mm++)
        [7, 14, 21, DAYS[mm]].forEach(function (d) {
          pts.push(balanceAt(a, mm, d));
        });
      var lo = Math.min.apply(null, pts);
      var hi = Math.max.apply(null, pts);
      var pad = (hi - lo) * 0.12 || 1;
      lo -= pad;
      hi += pad;
      var y = function (v) {
        return 80 - ((v - lo) / (hi - lo)) * 80;
      };
      var tw = el('div');
      var tr = el('div', 'fn-trend');
      tr.setAttribute('role', 'img');
      tr.setAttribute(
        'aria-label',
        fill(O.trend, { a: shortMonth(0), b: shortMonth(5), x: moneyText(pts[0]), y: moneyText(pts[pts.length - 1]) })
      );
      var sv = svg(
        'svg',
        { viewBox: '0 0 240 80', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'fn-svg'
      );
      sv.setAttribute('data-flip', 'true');
      sv.appendChild(svg('rect', { x: m * 40, y: 0, width: 40, height: 80 }, 'fn-trend-band'));
      var line = ctx.chartPath(
        pts.map(function (v, i) {
          return [i * 10, y(v)];
        })
      );
      sv.appendChild(svg('path', { d: line + ' L240,80 L0,80 Z' }, 'fn-trend-fill'));
      sv.appendChild(svg('path', { d: line }, 'fn-trend-line'));
      tr.appendChild(sv);
      var endAt = (m + 1) * 4;
      var dot = el('span', 'fn-trend-end');
      dot.style.insetInlineStart = ((endAt / 24) * 100).toFixed(2) + '%';
      dot.style.insetBlockStart = ((y(pts[endAt]) / 80) * 100).toFixed(2) + '%';
      tr.appendChild(dot);
      tw.appendChild(tr);
      var ax = el('div', 'fn-trend-axis');
      ax.setAttribute('aria-hidden', 'true');
      ax.appendChild(el('span', null, shortMonth(0)));
      ax.appendChild(el('span', null, shortMonth(5)));
      tw.appendChild(ax);
      h.appendChild(tw);
      return h;
    }

    function kpis() {
      var O = T.overview;
      var m = S.month;
      var unpaid = invoices.filter(function (v) {
        return v.status === 'sent' || v.status === 'overdue';
      });
      var owed = unpaid.reduce(function (s, v) {
        return s + v.total;
      }, 0);
      var late = unpaid.filter(function (v) {
        return v.status === 'overdue';
      }).length;
      var box = el('section', 'hw-kpis');
      [
        [
          'in',
          money(F.inc[m]),
          delta(F.inc[m], m ? F.inc[m - 1] : 0, true),
          function () {
            go('transactions', { ftype: 1, fcat: 'all', fdate: 0, q: '' });
          }
        ],
        [
          'out',
          money(F.exp[m]),
          delta(F.exp[m], m ? F.exp[m - 1] : 0, false),
          function () {
            go('transactions', { ftype: 2, fcat: 'all', fdate: 0, q: '' });
          }
        ],
        [
          'net',
          signed(F.net[m]),
          delta(F.net[m], m ? F.net[m - 1] : 0, true),
          function () {
            go('reports');
          }
        ],
        [
          'owed',
          money(owed),
          el('span', null, late ? fill(O.overdue, { n: num(late) }) : O.noOverdue),
          function () {
            go('invoices', { itab: late ? 4 : 0 });
          }
        ]
      ].forEach(function (k, i) {
        // The identity's number card (ctx.kpi), as a key that opens what it counts.
        var made = ctx.kpi(O.kpis[i], k[1], null, { spark: [F.inc, F.exp, F.net][i] });
        var card = b('hw-kpi', 'kpi-' + i, null, k[3], { 'data-tone': k[0] });
        while (made.firstChild) card.appendChild(made.firstChild);
        var foot = el('span', 'hw-kpi-delta');
        var mark = / hw-delta--(up|down)/.exec(k[2].className || '');
        if (mark) foot.className += ' hw-kpi-delta--' + mark[1];
        if (i === 3 && late) foot.className += ' hw-kpi-delta--down';
        foot.appendChild(k[2]);
        if (i < 3) foot.appendChild(el('small', null, O.vsLast));
        card.appendChild(foot);
        box.appendChild(card);
      });
      return box;
    }

    function axisNode(values) {
      var axis = el('div', 'fn-axis');
      axis.setAttribute('aria-hidden', 'true');
      values.forEach(function (v) {
        axis.appendChild(el('span', null, compact(v)));
      });
      return axis;
    }
    function gridLines(s, w) {
      [0, 50, 100, 150].forEach(function (yy) {
        s.appendChild(svg('line', { x1: 0, x2: w, y1: yy, y2: yy }, 'fn-grid'));
      });
      s.appendChild(svg('line', { x1: 0, x2: w, y1: 200, y2: 200 }, 'fn-baseline'));
    }
    function labelsRow(n, mark) {
      var l = el('div', 'fn-labels');
      l.setAttribute('aria-hidden', 'true');
      l.setAttribute('data-n', String(n));
      for (var i = 0; i < n; i++) {
        var s = el('span', null, shortMonth(i));
        if (i === mark) s.setAttribute('data-on', 'true');
        l.appendChild(s);
      }
      return l;
    }

    function barsPanel() {
      var O = T.overview;
      var legend = el('div', 'fn-legend');
      O.series.forEach(function (s, i) {
        var lb = b(
          null,
          'legend-' + i,
          null,
          function () {
            ctx.set(function (st) {
              st.show = st.show.slice();
              st.show[i] = !st.show[i];
            });
          },
          { 'aria-pressed': String(S.show[i]), 'aria-label': fill(O.seriesKey, { s: s }) }
        );
        var key = el('span', 'fn-key');
        key.setAttribute('data-s', String(i));
        lb.appendChild(key);
        lb.appendChild(el('span', null, s));
        legend.appendChild(lb);
      });
      var p = panel(O.bars[0], O.bars[1], legend);
      var series = [F.inc, F.exp];
      var on = [0, 1].filter(function (i) {
        return S.show[i];
      });
      var vals = [0];
      on.forEach(function (i) {
        vals = vals.concat(series[i]);
      });
      var top = niceTop((Math.max.apply(null, vals) * 1.05) / 4) * 4;
      var chart = el('div', 'fn-chart');
      chart.appendChild(axisNode([top, top * 0.75, top * 0.5, top * 0.25, 0]));
      var canvas = el('div', 'fn-canvas');
      var s = svg(
        'svg',
        { viewBox: '0 0 600 200', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'fn-svg'
      );
      s.setAttribute('data-flip', 'true');
      gridLines(s, 600);
      s.appendChild(svg('rect', { x: S.month * 100 + 4, y: 0, width: 92, height: 200, rx: 6 }, 'fn-band'));
      var bw = on.length === 2 ? 26 : 38;
      for (var i = 0; i < 6; i++) {
        var x0 = i * 100 + 50 - (on.length * bw + (on.length - 1) * 6) / 2;
        on.forEach(function (si, j) {
          var hgt = (series[si][i] / top) * 200;
          if (hgt < 0.5) return;
          var x = x0 + j * (bw + 6);
          var r = ctx.chart.style.bars === 'square' ? 0 : Math.min(5, hgt, bw / 2);
          var yy = 200 - hgt;
          var d =
            'M' +
            x +
            ',200 L' +
            x +
            ',' +
            (yy + r) +
            ' Q' +
            x +
            ',' +
            yy +
            ' ' +
            (x + r) +
            ',' +
            yy +
            ' L' +
            (x + bw - r) +
            ',' +
            yy +
            ' Q' +
            (x + bw) +
            ',' +
            yy +
            ' ' +
            (x + bw) +
            ',' +
            (yy + r) +
            ' L' +
            (x + bw) +
            ',200 Z';
          var path = svg('path', { d: d }, 'fn-r');
          path.setAttribute('data-s', String(si));
          s.appendChild(path);
        });
      }
      canvas.appendChild(s);
      var cols = el('div', 'fn-cols');
      for (var c = 0; c < 6; c++)
        (function (i) {
          var col = b(
            'fn-col',
            'bar-' + i,
            null,
            function () {
              setMonth(i);
            },
            {
              'aria-pressed': String(i === S.month),
              'aria-label': fill(O.barLabel, {
                m: monthYear(i),
                i: moneyText(F.inc[i]),
                e: moneyText(F.exp[i]),
                n: signedText(F.inc[i] - F.exp[i])
              })
            }
          );
          var tip = el('span', 'fn-tip');
          tip.setAttribute('aria-hidden', 'true');
          tip.appendChild(el('strong', null, monthYear(i)));
          [0, 1].forEach(function (si) {
            if (!S.show[si]) return;
            var row = el('span');
            var key = el('span', 'fn-key');
            key.setAttribute('data-s', String(si));
            row.appendChild(key);
            var rowV = el('span', null, O.series[si] + ': ');
            rowV.appendChild(money(series[si][i]));
            row.appendChild(rowV);
            tip.appendChild(row);
          });
          var tipNet = el('span', null, O.net + ': ');
          tipNet.appendChild(signed(F.inc[i] - F.exp[i]));
          tip.appendChild(tipNet);
          col.appendChild(tip);
          // Direct labels: the first shown series' value over its bar (one number a month).
          if (ctx.chart.style.labels === 'direct' && on.length) {
            var lv = series[on[0]][i];
            var val = el('span', 'fn-val', compact(lv));
            val.setAttribute('aria-hidden', 'true');
            val.style.insetBlockStart = (100 - Math.min(100, (lv / top) * 100)).toFixed(2) + '%';
            col.appendChild(val);
          }
          cols.appendChild(col);
        })(c);
      canvas.appendChild(cols);
      if (!on.length) canvas.appendChild(el('div', 'fn-empty-chart', O.pickSeries));
      chart.appendChild(canvas);
      chart.appendChild(labelsRow(6, S.month));
      p.appendChild(chart);
      return p;
    }

    function flowPanel() {
      var O = T.overview;
      var nets = F.net.slice();
      var avg = (nets[3] + nets[4] + nets[5]) / 3;
      var fc = [0.94, 0.9, 1.04].map(function (f) {
        return Math.round((avg * f) / 100) * 100;
      });
      var vals = nets.concat(fc);
      var hi = Math.max.apply(null, vals.concat([0]));
      var lo = Math.min.apply(null, vals.concat([0]));
      // Four even steps of a round size, from zero (or a round step under the lowest month) up.
      var step = niceTop(((hi - lo) * 1.08) / 4);
      var bottom = lo < 0 ? -Math.ceil(-lo / step) * step : 0;
      while (bottom + 4 * step < hi) step = niceTop(step * 1.01);
      var top = bottom + 4 * step;
      var y = function (v) {
        return ((top - v) / (top - bottom)) * 200;
      };
      var legend = el('div', 'fn-legend');
      [
        ['line', O.actual],
        ['dash', O.forecast]
      ].forEach(function (l) {
        var s = el('span');
        var key = el('span', 'fn-key');
        key.setAttribute('data-s', l[0]);
        s.appendChild(key);
        s.appendChild(el('span', null, l[1]));
        legend.appendChild(s);
      });
      var p = panel(O.flow[0], O.flow[1], legend);
      var chart = el('div', 'fn-chart');
      chart.appendChild(
        axisNode(
          [0, 1, 2, 3, 4].map(function (k) {
            return top - ((top - bottom) * k) / 4;
          })
        )
      );
      var canvas = el('div', 'fn-canvas');
      var s = svg(
        'svg',
        { viewBox: '0 0 900 200', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'fn-svg'
      );
      s.setAttribute('data-flip', 'true');
      s.appendChild(svg('rect', { x: 600, y: 0, width: 300, height: 200 }, 'fn-fzone'));
      gridLines(s, 900);
      if (bottom < 0) s.appendChild(svg('line', { x1: 0, x2: 900, y1: y(0), y2: y(0) }, 'fn-zero'));
      var pts = vals.map(function (v, i) {
        return [i * 100 + 50, y(v)];
      });
      var actual = ctx.chartPath(pts.slice(0, 6));
      s.appendChild(
        svg('path', { d: actual + ' L550,' + y(0).toFixed(2) + ' L50,' + y(0).toFixed(2) + ' Z' }, 'fn-fill')
      );
      s.appendChild(svg('path', { d: actual }, 'fn-line'));
      var fpath = svg('path', { d: ctx.chartPath(pts.slice(5)) }, 'fn-line');
      fpath.setAttribute('data-f', 'true');
      s.appendChild(fpath);
      canvas.appendChild(s);
      var cols = el('div', 'fn-cols');
      vals.forEach(function (v, i) {
        var f = i > NOW;
        var col = b(
          'fn-col',
          'flow-' + i,
          null,
          function () {
            if (!f) setMonth(i);
          },
          { 'aria-label': fill(f ? O.flowForecast : O.flowLabel, { m: monthYear(i), n: signedText(v) }) }
        );
        if (!f) col.setAttribute('aria-pressed', String(i === S.month));
        var pt = el('span', 'fn-pt');
        if (f) pt.setAttribute('data-f', 'true');
        pt.style.insetBlockStart = ((y(v) / 200) * 100).toFixed(2) + '%';
        col.appendChild(pt);
        var tip = el('span', 'fn-tip');
        tip.setAttribute('aria-hidden', 'true');
        tip.appendChild(el('strong', null, monthYear(i)));
        var tipV = el('span', null, (f ? O.forecast : O.net) + ': ');
        tipV.appendChild(signed(v));
        tip.appendChild(tipV);
        col.appendChild(tip);
        // Direct labels: the last actual month's value at the line.
        if (ctx.chart.style.labels === 'direct' && i === NOW) {
          var val = el('span', 'fn-val', compact(v));
          val.setAttribute('aria-hidden', 'true');
          val.style.insetBlockStart = ((y(v) / 200) * 100).toFixed(2) + '%';
          col.appendChild(val);
        }
        cols.appendChild(col);
      });
      canvas.appendChild(cols);
      chart.appendChild(canvas);
      chart.appendChild(labelsRow(9, S.month));
      p.appendChild(chart);
      return p;
    }

    function donutPanel() {
      var O = T.overview;
      var D = O.donut;
      var data = byCat([S.month], S.acct);
      var total = EXP.reduce(function (s, c) {
        return s + data[c];
      }, 0);
      var p = panel(D[0], monthYear(S.month));
      if (!total) {
        p.appendChild(el('p', 'fn-hint', D[3]));
        return p;
      }
      var row = el('div', 'fn-donut');
      var ring = el('div', 'fn-ring');
      if (S.cat) ring.setAttribute('data-on', S.cat);
      var sv = svg('svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true', focusable: 'false' });
      var R = 46;
      var C = 2 * Math.PI * R;
      sv.appendChild(svg('circle', { cx: 60, cy: 60, r: R }, 'fn-track'));
      var centre = el('div', 'fn-centre');
      centre.setAttribute('data-k', 'centre');
      var cAmount = el('strong');
      var cName = el('small');
      var cShare = el('small');
      centre.appendChild(cAmount);
      centre.appendChild(cName);
      centre.appendChild(cShare);
      function showCentre(c) {
        if (c) {
          cAmount.replaceChildren(money(data[c] || 0));
          cName.textContent = T.cats[c];
          cShare.textContent = pct((data[c] || 0) / total) + ' ' + D[2];
        } else {
          cAmount.replaceChildren(money(total));
          cName.textContent = D[1];
          cShare.textContent = '';
        }
      }
      function pickCat(c) {
        ctx.set({ cat: S.cat === c ? null : c });
      }
      var at = 0;
      EXP.forEach(function (c) {
        var v = data[c];
        if (!v) return;
        var len = (v / total) * C;
        var sg = svg(
          'circle',
          {
            cx: 60,
            cy: 60,
            r: R,
            'stroke-dasharray': Math.max(len - 1.6, 0.6).toFixed(2) + ' ' + C.toFixed(2),
            'stroke-dashoffset': (-at).toFixed(2),
            transform: 'rotate(-90 60 60)'
          },
          'fn-seg'
        );
        sg.setAttribute('data-c', c);
        if (S.cat === c) sg.setAttribute('data-on', 'true');
        sg.addEventListener('mouseenter', function () {
          showCentre(c);
        });
        sg.addEventListener('mouseleave', function () {
          showCentre(S.cat);
        });
        sg.addEventListener('click', function () {
          pickCat(c);
        });
        sv.appendChild(sg);
        at += len;
      });
      ring.appendChild(sv);
      ring.appendChild(centre);
      showCentre(S.cat);
      row.appendChild(ring);
      var list = el('ul', 'fn-cats');
      EXP.forEach(function (c) {
        var v = data[c];
        if (!v) return;
        var li = el('li');
        var btn = b(
          null,
          'cat-' + c,
          null,
          function () {
            pickCat(c);
          },
          {
            'aria-pressed': String(S.cat === c),
            'aria-label': fill(O.catKey, { c: T.cats[c], n: moneyText(v), p: pct(v / total) })
          }
        );
        var dt = el('span', 'fn-dot');
        dt.setAttribute('data-c', c);
        btn.appendChild(dt);
        btn.appendChild(el('span', null, T.cats[c]));
        btn.appendChild(hold('b', null, money(v)));
        ['mouseenter', 'focus'].forEach(function (ev) {
          btn.addEventListener(ev, function () {
            showCentre(c);
          });
        });
        ['mouseleave', 'blur'].forEach(function (ev) {
          btn.addEventListener(ev, function () {
            showCentre(S.cat);
          });
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
      row.appendChild(list);
      p.appendChild(row);
      if (S.cat)
        p.appendChild(
          b('fn-link', 'cat-view', fill(O.viewTx, { c: T.cats[S.cat] }), function () {
            go('transactions', { fcat: S.cat, ftype: 2, fdate: 0, q: '' });
          })
        );
      return p;
    }

    function billsPanel() {
      var O = T.overview;
      var B = O.bills;
      var p = panel(B[0], null);
      p.setAttribute('data-sec', 'bills');
      var list = el('ul', 'fn-list');
      billList().forEach(function (x) {
        var li = el('li');
        var paid = Object.prototype.hasOwnProperty.call(S.paid, x.i);
        if (paid) li.setAttribute('data-paid', 'true');
        else if (x.m === NOW && x.d < TODAY) li.setAttribute('data-late', 'true');
        li.appendChild(calBox(x.m, x.d));
        var tx = el('span', 'fn-list-text');
        var name = x.t != null ? x.t : T.payees[x.p];
        tx.appendChild(el('strong', null, name));
        tx.appendChild(
          el(
            'small',
            null,
            (x.label != null ? x.label : fill(U.dueOn, { d: dated(x.m, x.d) })) + ' · ' + T.accounts[x.acct][0]
          )
        );
        li.appendChild(tx);
        li.appendChild(hold('b', 'fn-num', money(x.amount)));
        if (paid) {
          var pp = pill('paid', B[2]);
          pp.insertBefore(ctx.icon('check'), pp.firstChild);
          li.appendChild(pp);
        } else
          li.appendChild(
            b(
              'fn-alt',
              'pay-' + x.i,
              B[1],
              function () {
                pay(x);
              },
              { 'data-size': 'sm', 'aria-label': fill(B[3], { p: name, n: moneyText(x.amount) }) }
            )
          );
        list.appendChild(li);
      });
      p.appendChild(list);
      return p;
    }

    function budgetsSummary() {
      var O = T.overview;
      var rows = budgetRows(S.month)
        .slice()
        .sort(function (x, y) {
          return y.r - x.r;
        })
        .slice(0, 4);
      var p = panel(
        O.budgets[0],
        monthYear(S.month),
        b('fn-link', 'budgets-all', O.budgets[1], function () {
          go('budgets');
        })
      );
      var list = el('ul', 'fn-blist');
      rows.forEach(function (r) {
        list.appendChild(budgetRow(r, false));
      });
      p.appendChild(list);
      return p;
    }

    function recentPanel() {
      var O = T.overview;
      var p = panel(
        O.recent[0],
        null,
        b('fn-link', 'recent-all', O.recent[1], function () {
          go('transactions', { fdate: 0, q: '', ftype: 0, fcat: 'all' });
        })
      );
      var list = el('ul', 'fn-list');
      all
        .filter(function (t) {
          return touches(t, S.acct) && t.m <= S.month;
        })
        .sort(byDate)
        .slice(0, 5)
        .forEach(function (t) {
          var li = el('li');
          li.appendChild(calBox(t.m, t.d));
          var tx = el('span', 'fn-list-text');
          tx.appendChild(
            b('fn-open', 'recent-' + t.id, payee(t), function () {
              openLayer({ tx: t.id }, 'panel-close', 'recent-' + t.id, 'panel');
            })
          );
          tx.appendChild(el('small', null, T.cats[t.cat]));
          li.appendChild(tx);
          li.appendChild(amountNode(t));
          list.appendChild(li);
        });
      p.appendChild(list);
      return p;
    }

    function overview() {
      var O = T.overview;
      var acts = el('div', 'fn-actions');
      acts.appendChild(
        b('fn-alt', 'export-overview', U.export, function () {
          toast('exported');
        })
      );
      acts.appendChild(
        primary(U.add, 'add-tx', function () {
          openAdd('add-tx');
        })
      );
      main.appendChild(
        heading(T.pages.overview, fill(O.lead, { m: monthYear(S.month), a: T.accounts[S.acct][0] }), acts)
      );
      main.appendChild(hero());
      main.appendChild(kpis());
      var p1 = el('div', 'fn-pair');
      p1.appendChild(barsPanel());
      p1.appendChild(donutPanel());
      main.appendChild(p1);
      var p2 = el('div', 'fn-pair');
      p2.appendChild(flowPanel());
      p2.appendChild(billsPanel());
      main.appendChild(p2);
      var p3 = el('div', 'fn-pair');
      p3.setAttribute('data-even', 'true');
      p3.appendChild(budgetsSummary());
      p3.appendChild(recentPanel());
      main.appendChild(p3);
    }

    /* ---------- transactions ---------- */

    function transactions() {
      var X = T.tx;
      var acts = el('div', 'fn-actions');
      acts.appendChild(
        b('fn-alt', 'export-tx', U.export, function () {
          toast('exported');
        })
      );
      acts.appendChild(
        primary(U.add, 'add-tx', function () {
          openAdd('add-tx');
        })
      );
      main.appendChild(heading(T.pages.transactions, X.lead, acts));
      var wrap = el('section', 'fn-panel');
      var filters = el('div', 'fn-filters');
      var fs = el('label', 'fn-search');
      fs.appendChild(ctx.icon('search'));
      var fq = el('input');
      fq.type = 'search';
      fq.value = S.q;
      fq.placeholder = X.search;
      fq.setAttribute('aria-label', X.search);
      fq.setAttribute('data-k', 'tx-q');
      keyed['tx-q'] = fq;
      fq.addEventListener('input', function () {
        ctx.set({ q: fq.value, pageNo: 0, picked: [] });
      });
      fs.appendChild(fq);
      filters.appendChild(fs);
      filters.appendChild(
        field(
          X.type,
          select(
            'f-type',
            X.types.map(function (t, i) {
              return [i, t];
            }),
            S.ftype,
            function (v) {
              ctx.set({ ftype: Number(v), fcat: 'all', pageNo: 0, picked: [] });
            }
          )
        )
      );
      var catOpts = [['all', X.anyCat]];
      var groups = [];
      if (S.ftype !== 1 && S.ftype !== 3)
        groups.push([
          T.catGroups[0],
          EXP.map(function (c) {
            return [c, T.cats[c]];
          })
        ]);
      if (S.ftype === 0 || S.ftype === 1)
        groups.push([
          T.catGroups[1],
          INC.map(function (c) {
            return [c, T.cats[c]];
          })
        ]);
      var fc = select(
        'f-cat',
        [['', [catOpts[0]]]].concat(groups),
        S.fcat,
        function (v) {
          ctx.set({ fcat: v, pageNo: 0, picked: [] });
        },
        null,
        true
      );
      // The first group holds only «all categories»: it stays a plain option.
      var g0 = fc.querySelector('optgroup');
      if (g0) {
        fc.insertBefore(g0.firstChild, g0);
        fc.removeChild(g0);
      }
      fc.disabled = S.ftype === 3;
      filters.appendChild(field(X.cat, fc));
      filters.appendChild(
        field(
          X.date,
          select(
            'f-date',
            X.dates.map(function (t, i) {
              return [i, i ? t : t + ': ' + monthYear(S.month)];
            }),
            S.fdate,
            function (v) {
              ctx.set({ fdate: Number(v), pageNo: 0, picked: [] });
            }
          )
        )
      );
      wrap.appendChild(filters);
      if (S.acct !== 'all') {
        var chips = el('div', 'fn-chips');
        chips.appendChild(el('span', null, fill(X.only, { a: T.accounts[S.acct][0] })));
        chips.appendChild(
          b('fn-link', 'show-all-accts', X.allAccts, function () {
            ctx.set({ acct: 'all', pageNo: 0, picked: [], focus: 'tx-q' });
          })
        );
        wrap.appendChild(chips);
      }

      var qq = S.q.trim().toLowerCase();
      var months = S.fdate === 0 ? [S.month] : S.fdate === 1 ? [S.month - 2, S.month - 1, S.month] : [0, 1, 2, 3, 4, 5];
      var types = [null, 'income', 'expense', 'transfer'];
      var list = all.filter(function (t) {
        if (!touches(t, S.acct) || months.indexOf(t.m) === -1) return false;
        if (types[S.ftype] && t.type !== types[S.ftype]) return false;
        if (S.fcat !== 'all' && t.cat !== S.fcat) return false;
        if (!qq) return true;
        return (
          payee(t).toLowerCase().indexOf(qq) !== -1 ||
          T.cats[t.cat].toLowerCase().indexOf(qq) !== -1 ||
          String(S.notes[t.id] || '')
            .toLowerCase()
            .indexOf(qq) !== -1
        );
      });
      var by = S.sort;
      list.sort(function (x, y) {
        var r =
          by === 'payee'
            ? payee(x).localeCompare(payee(y), ctx.lang)
            : by === 'cat'
              ? T.cats[x.cat].localeCompare(T.cats[y.cat], ctx.lang)
              : by === 'amount'
                ? shownValue(x) - shownValue(y)
                : x.m * 100 + x.d - (y.m * 100 + y.d);
        return (r || x.id - y.id) * S.dir;
      });
      var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      var pageNo = Math.min(S.pageNo, pages - 1);
      var rows = list.slice(pageNo * PER_PAGE, pageNo * PER_PAGE + PER_PAGE);

      if (S.picked.length) {
        var bulk = el('div', 'fn-bulk');
        bulk.setAttribute('role', 'region');
        bulk.setAttribute('aria-label', fill(X.picked, { n: num(S.picked.length) }));
        if (anim === 'bulk') bulk.setAttribute('data-anim', '');
        bulk.appendChild(el('strong', null, fill(X.picked, { n: num(S.picked.length) })));
        var mv = select(
          'bulk-cat',
          [['', [['', X.moveTo]]]].concat([
            [
              T.catGroups[0],
              EXP.map(function (c) {
                return [c, T.cats[c]];
              })
            ],
            [
              T.catGroups[1],
              INC.map(function (c) {
                return [c, T.cats[c]];
              })
            ]
          ]),
          '',
          function (v) {
            if (!v) return;
            var type = INC.indexOf(v) !== -1 ? 'income' : 'expense';
            var ids = all
              .filter(function (t) {
                return S.picked.indexOf(t.id) !== -1 && t.type === type;
              })
              .map(function (t) {
                return t.id;
              });
            ctx.set(function (s) {
              s.catOf = Object.assign({}, s.catOf);
              ids.forEach(function (id) {
                s.catOf[id] = v;
              });
              s.picked = [];
              s.focus = 'pick-all';
            });
            toast('recatMany', { c: v, n: ids.length });
          },
          'fn-catsel',
          true
        );
        var mg0 = mv.querySelector('optgroup');
        if (mg0) {
          mv.insertBefore(mg0.firstChild, mg0);
          mv.removeChild(mg0);
        }
        mv.setAttribute('aria-label', X.moveTo);
        bulk.appendChild(mv);
        bulk.appendChild(
          b(null, 'bulk-export', U.export, function () {
            toast('exported');
          })
        );
        bulk.appendChild(
          b(null, 'bulk-remove', X.remove, function () {
            removeTx(S.picked.slice(), false);
          })
        );
        bulk.appendChild(
          b(null, 'bulk-clear', X.clear, function () {
            ctx.set({ picked: [], focus: 'pick-all' });
          })
        );
        wrap.appendChild(bulk);
      }

      if (!rows.length) {
        var empty = el('div', 'fn-empty');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('strong', null, X.none[0]));
        empty.appendChild(el('p', null, X.none[1]));
        empty.appendChild(
          b('fn-alt', 'clear-filters', X.none[2], function () {
            ctx.set({ q: '', ftype: 0, fcat: 'all', fdate: 2, focus: 'tx-q' });
          })
        );
        wrap.appendChild(empty);
      } else {
        var table = el('table', 'fn-table');
        var thead = el('thead');
        var hr = el('tr');
        var th0 = el('th');
        th0.setAttribute('data-col', 'check');
        var ids = rows.map(function (t) {
          return t.id;
        });
        var allOn = ids.every(function (id) {
          return S.picked.indexOf(id) !== -1;
        });
        var someOn = ids.some(function (id) {
          return S.picked.indexOf(id) !== -1;
        });
        th0.appendChild(
          tick('pick-all', allOn ? true : someOn ? 'mixed' : false, X.pickAll, function () {
            ctx.set({ picked: allOn ? [] : ids.slice(), anim: S.picked.length ? null : 'bulk' });
          })
        );
        hr.appendChild(th0);
        [
          ['date', 'date'],
          ['payee', 'desc'],
          ['cat', 'cat'],
          [null, 'acct'],
          ['amount', 'amount']
        ].forEach(function (c, i) {
          var th = el('th');
          th.setAttribute('data-col', c[1]);
          if (!c[0]) {
            th.textContent = X.head[i];
          } else {
            if (S.sort === c[0]) th.setAttribute('aria-sort', S.dir > 0 ? 'ascending' : 'descending');
            var sb = b(
              null,
              'sort-' + c[0],
              null,
              function () {
                ctx.set({ sort: c[0], dir: S.sort === c[0] ? -S.dir : c[0] === 'date' ? -1 : 1 });
              },
              { 'aria-label': fill(X.sortBy, { name: X.head[i] }) }
            );
            sb.appendChild(el('span', null, X.head[i]));
            sb.appendChild(ctx.icon('chevron'));
            th.appendChild(sb);
          }
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        rows.forEach(function (t) {
          var tr = el('tr');
          tr.setAttribute('data-row', String(t.id));
          var on = S.picked.indexOf(t.id) !== -1;
          if (on) tr.setAttribute('data-on', 'true');
          tr.addEventListener('click', function (e) {
            if (e.target.closest('.fn-box, .fn-open, select')) return;
            openLayer({ tx: t.id }, 'panel-close', 'open-' + t.id, 'panel');
          });
          var c0 = el('td');
          c0.setAttribute('data-col', 'check');
          c0.appendChild(
            tick('pick-' + t.id, on, fill(X.pick, { p: payee(t) }), function () {
              var first = !S.picked.length;
              ctx.set(function (s) {
                s.picked =
                  s.picked.indexOf(t.id) === -1
                    ? s.picked.concat([t.id])
                    : s.picked.filter(function (x) {
                        return x !== t.id;
                      });
                if (first) s.anim = 'bulk';
              });
            })
          );
          tr.appendChild(c0);
          var cd = el('td', null, dated(t.m, t.d));
          cd.setAttribute('data-col', 'date');
          tr.appendChild(cd);
          var cdesc = el('td');
          cdesc.setAttribute('data-col', 'desc');
          var dsc = el('span', 'fn-desc');
          dsc.appendChild(
            b('fn-open', 'open-' + t.id, payee(t), function () {
              openLayer({ tx: t.id }, 'panel-close', 'open-' + t.id, 'panel');
            })
          );
          var meta = el('small');
          meta.appendChild(el('span', null, T.types[t.type]));
          if (hasReceipt(t)) meta.appendChild(el('span', 'fn-tag', X.receipt));
          if (S.notes[t.id]) meta.appendChild(el('span', 'fn-tag', X.note));
          dsc.appendChild(meta);
          cdesc.appendChild(dsc);
          tr.appendChild(cdesc);
          var cc = el('td');
          cc.setAttribute('data-col', 'cat');
          cc.appendChild(catSelect(t, 'cat-of-' + t.id));
          tr.appendChild(cc);
          var ca = el(
            'td',
            null,
            T.accounts[t.acct][0] + (t.to ? ' · ' + fill(X.toAcct, { a: T.accounts[t.to][0] }) : '')
          );
          ca.setAttribute('data-col', 'acct');
          tr.appendChild(ca);
          var cm = el('td');
          cm.setAttribute('data-col', 'amount');
          cm.appendChild(amountNode(t));
          tr.appendChild(cm);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
      }
      var sums = el('div', 'fn-sum-line');
      var inSum = 0;
      var outSum = 0;
      list.forEach(function (t) {
        var v = shownValue(t);
        if (v > 0) inSum += v;
        else outSum -= v;
      });
      sums.appendChild(rich('span', null, X.totals, { i: money(inSum), o: money(outSum) }));
      wrap.appendChild(sums);
      var pager = el('div', 'fn-pager');
      var from = list.length ? pageNo * PER_PAGE + 1 : 0;
      pager.appendChild(
        el(
          'span',
          null,
          num(from) + '–' + num(Math.min(list.length, (pageNo + 1) * PER_PAGE)) + ' ' + U.of + ' ' + num(list.length)
        )
      );
      var pg = el('div', 'fn-pages');
      pg.setAttribute('role', 'group');
      pg.setAttribute('aria-label', U.page);
      var prev = b(null, 'pg-prev', U.prev, function () {
        ctx.set({ pageNo: pageNo - 1 });
      });
      prev.disabled = pageNo === 0;
      pg.appendChild(prev);
      var lo = Math.max(0, Math.min(pageNo - 2, pages - 5));
      for (var i = lo; i < Math.min(pages, lo + 5); i++)
        (function (n) {
          var pb = b(
            null,
            'pg-' + n,
            num(n + 1),
            function () {
              ctx.set({ pageNo: n });
            },
            { 'aria-label': U.page + ' ' + num(n + 1) }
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

    /* ---------- budgets ---------- */

    function budgets() {
      var B = T.budgets;
      main.appendChild(heading(T.pages.budgets, fill(B.lead, { m: monthYear(S.month) }), null));
      var rows = budgetRows(S.month);
      var tb = rows.reduce(function (s, r) {
        return s + r.b;
      }, 0);
      var ts = rows.reduce(function (s, r) {
        return s + r.s;
      }, 0);
      var sum = el('section', 'fn-panel');
      var totals = el('div', 'fn-totals');
      [
        [B.totals[0], money(tb)],
        [B.totals[1], money(ts)],
        [B.totals[2], money(tb - ts)]
      ].forEach(function (x) {
        var d = el('div');
        d.appendChild(el('span', null, x[0]));
        d.appendChild(hold('b', null, x[1]));
        totals.appendChild(d);
      });
      sum.appendChild(totals);
      sum.appendChild(meter(ts / tb, ts > tb ? 'over' : ts / tb >= 0.8 ? 'near' : null));
      main.appendChild(sum);
      var pair = el('div', 'fn-pair');
      var lp = panel(T.pages.budgets, monthYear(S.month));
      var list = el('ul', 'fn-blist');
      rows.forEach(function (r) {
        list.appendChild(budgetRow(r, true));
      });
      lp.appendChild(list);
      pair.appendChild(lp);
      var G = B.goal;
      var gp = panel(G[0], G[1]);
      var saved = balanceAt('savings', NOW, TODAY);
      var share = Math.min(1, saved / GOAL);
      var goal = el('div', 'fn-goal');
      var ring = el('div', 'fn-goal-ring');
      ring.setAttribute('role', 'img');
      ring.setAttribute('aria-label', fill(G[2], { s: moneyText(saved), g: moneyText(GOAL) }));
      var R = 42;
      var C = 2 * Math.PI * R;
      var sv = svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true', focusable: 'false' });
      sv.appendChild(svg('circle', { cx: 50, cy: 50, r: R }, 'fn-goal-track'));
      sv.appendChild(
        svg(
          'circle',
          { cx: 50, cy: 50, r: R, 'stroke-dasharray': (share * C).toFixed(2) + ' ' + C.toFixed(2) },
          'fn-goal-arc'
        )
      );
      ring.appendChild(sv);
      var rs = el('strong', null, pct(share));
      rs.setAttribute('aria-hidden', 'true');
      ring.appendChild(rs);
      goal.appendChild(ring);
      var gt = el('div', 'fn-goal-text');
      gt.appendChild(rich('strong', null, G[2], { s: money(saved), g: money(GOAL) }));
      gt.appendChild(rich('p', null, G[4], { n: money(Math.max(0, GOAL - saved)) }));
      gt.appendChild(meter(share, 'ok'));
      gt.appendChild(primary(fill(G[3], { n: moneyText(5000) }), 'goal-move', moveToSavings));
      goal.appendChild(gt);
      gp.appendChild(goal);
      pair.appendChild(gp);
      main.appendChild(pair);
    }

    /* ---------- invoices ---------- */

    function invoicesPage() {
      var I = T.invoices;
      var acts = el('div', 'fn-actions');
      acts.appendChild(
        primary(I.add, 'inv-new', function () {
          openInvoiceDialog('inv-new');
        })
      );
      main.appendChild(heading(T.pages.invoices, I.lead, acts));
      var unpaid = invoices.filter(function (v) {
        return v.status === 'sent' || v.status === 'overdue';
      });
      var sumOf = function (l) {
        return l.reduce(function (s, v) {
          return s + v.total;
        }, 0);
      };
      var got = invoices.filter(function (v) {
        return v.status === 'paid' && (v.due[0] === NOW || S.istatus[v.n] === 'paid');
      });
      var tiles = el('section', 'fn-kpis');
      [
        ['owed', I.sums[0], sumOf(unpaid)],
        [
          'late',
          I.sums[1],
          sumOf(
            unpaid.filter(function (v) {
              return v.status === 'overdue';
            })
          )
        ],
        ['net', fill(I.sums[2], { m: monthName(NOW) }), sumOf(got)]
      ].forEach(function (x, i) {
        var k = el('div', 'fn-kpi');
        k.setAttribute('data-tone', x[0]);
        k.setAttribute('data-k', 'isum-' + i);
        k.appendChild(el('span', null, x[1]));
        k.appendChild(hold('strong', null, money(x[2])));
        tiles.appendChild(k);
      });
      main.appendChild(tiles);
      var wrap = el('section', 'fn-panel');
      var counts = ISTATUS.map(function (st) {
        return invoices.filter(function (v) {
          return st === 'all' || v.status === st;
        }).length;
      });
      wrap.appendChild(
        tabs(
          I.tabs,
          S.itab,
          'itab-',
          function (i) {
            ctx.set({ itab: i });
          },
          counts
        )
      );
      var rows = invoices.filter(function (v) {
        return S.itab === 0 || v.status === ISTATUS[S.itab];
      });
      if (!rows.length) {
        var empty = el('div', 'fn-empty');
        empty.appendChild(el('p', null, I.none));
        wrap.appendChild(empty);
      } else {
        var table = el('table', 'fn-table fn-itable');
        var thead = el('thead');
        var hr = el('tr');
        ['num', 'client', 'issued', 'due', 'amount', 'status', 'act'].forEach(function (c, i) {
          var th = el('th', null, I.head[i]);
          th.setAttribute('data-col', c);
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        rows.forEach(function (v) {
          var tr = el('tr');
          tr.setAttribute('data-row', String(v.n));
          tr.addEventListener('click', function (e) {
            if (e.target.closest('button')) return;
            openLayer({ inv: v.n }, 'panel-close', 'inv-open-' + v.n, 'panel');
          });
          var c1 = el('td');
          c1.setAttribute('data-col', 'num');
          var ob = b(
            'fn-open',
            'inv-open-' + v.n,
            null,
            function () {
              openLayer({ inv: v.n }, 'panel-close', 'inv-open-' + v.n, 'panel');
            },
            { 'aria-label': fill(I.open, { n: 'INV-' + v.n }) }
          );
          ob.appendChild(invNo(v.n));
          c1.appendChild(ob);
          tr.appendChild(c1);
          var c2 = el('td', null, T.clients[v.c]);
          c2.setAttribute('data-col', 'client');
          tr.appendChild(c2);
          var c3 = el('td', null, dated(v.issued[0], v.issued[1]));
          c3.setAttribute('data-col', 'issued');
          tr.appendChild(c3);
          var c4 = el('td', null, dated(v.due[0], v.due[1]));
          c4.setAttribute('data-col', 'due');
          tr.appendChild(c4);
          var c5 = el('td');
          c5.setAttribute('data-col', 'amount');
          c5.appendChild(hold('span', 'fn-amt', money(v.total)));
          tr.appendChild(c5);
          var c6 = el('td');
          c6.setAttribute('data-col', 'status');
          c6.appendChild(pill(v.status, I.statuses[v.status]));
          tr.appendChild(c6);
          var c7 = el('td');
          c7.setAttribute('data-col', 'act');
          if (v.status === 'draft')
            c7.appendChild(
              b(
                'fn-alt',
                'inv-send-' + v.n,
                I.send,
                function () {
                  sendInvoice(v);
                },
                { 'data-size': 'sm' }
              )
            );
          else if (v.status !== 'paid')
            c7.appendChild(
              b(
                'fn-alt',
                'inv-paid-' + v.n,
                I.markPaid,
                function () {
                  markPaid(v);
                },
                { 'data-size': 'sm' }
              )
            );
          else c7.appendChild(el('span', 'fn-muted', U.none));
          tr.appendChild(c7);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
      }
      main.appendChild(wrap);
    }

    /* ---------- reports ---------- */

    function sumsFor(months) {
      var inc = 0;
      var exp = 0;
      var cats = byCat(months, S.acct);
      all.forEach(function (t) {
        if (months.indexOf(t.m) === -1) return;
        if (S.acct !== 'all' && t.acct !== S.acct) return;
        if (t.type === 'income') inc += t.amount;
        if (t.type === 'expense') exp += t.amount;
      });
      return { inc: inc, exp: exp, net: inc - exp, cats: cats };
    }
    function reports() {
      var R = T.reports;
      var acts = el('div', 'fn-actions');
      acts.appendChild(
        seg(
          R.periods,
          S.rperiod,
          'rp-',
          function (i) {
            if (i === S.rperiod) return;
            ctx.set({ rperiod: i, loading: true });
            ctx.later(450, function (s) {
              s.loading = false;
            });
          },
          R.periodLabel
        )
      );
      var ex = primary(S.exporting ? U.exporting : R.exportPdf, 'export-report', function () {
        if (S.exporting) return;
        ctx.set({ exporting: true });
        ctx.later(900, function (s) {
          s.exporting = false;
          s.toastN += 1;
          s.toast = { k: 'exported', v: {}, id: s.toastN, undo: false };
          var id = s.toastN;
          ctx.later(5000, function (s2) {
            if (s2.toast && s2.toast.id === id) s2.toast = null;
          });
        });
      });
      if (S.exporting) ex.setAttribute('aria-busy', 'true');
      acts.appendChild(ex);
      main.appendChild(heading(T.pages.reports, R.lead, acts));
      if (S.loading && ctx.live) {
        var sk = el('section', 'fn-panel');
        sk.setAttribute('aria-busy', 'true');
        sk.setAttribute('aria-label', R.loading);
        var sl = el('div', 'fn-skel-list');
        [60, 90, 75, 85, 50, 70].forEach(function (w) {
          var s = el('span', 'fn-skel');
          s.style.inlineSize = w + '%';
          sl.appendChild(s);
        });
        sk.appendChild(sl);
        main.appendChild(sk);
        return;
      }
      var m = S.month;
      var span = S.rperiod === 0 ? 1 : 3;
      var cur = [];
      var prev = [];
      for (var i = 0; i < span; i++) {
        if (m - i >= 0) cur.unshift(m - i);
        if (m - span - i >= 0) prev.unshift(m - span - i);
      }
      var label = function (ms) {
        if (!ms.length) return U.none;
        return ms.length === 1
          ? monthYear(ms[0])
          : fill(U.period, { a: shortMonth(ms[0]), b: monthYear(ms[ms.length - 1]) });
      };
      var A = sumsFor(cur);
      var P = prev.length ? sumsFor(prev) : null;
      var pair = el('div', 'fn-pair');
      var sp = panel(R.summary, fill(R.compare, { a: label(cur), b: label(prev) }));
      var duo = el('ul', 'fn-duo');
      var topV = Math.max(A.inc, A.exp, P ? P.inc : 0, P ? P.exp : 0, 1);
      [
        [R.income, A.inc, P && P.inc],
        [R.expenses, A.exp, P && P.exp],
        [R.net, A.net, P && P.net]
      ].forEach(function (x) {
        var li = el('li');
        var line = el('div');
        line.appendChild(el('span', null, x[0]));
        line.appendChild(hold('b', null, money(x[1])));
        li.appendChild(line);
        li.appendChild(meter(Math.max(0, x[1]) / topV, x[1] < 0 ? 'over' : null));
        li.appendChild(meter(Math.max(0, x[2] || 0) / topV));
        duo.appendChild(li);
      });
      sp.appendChild(duo);
      pair.appendChild(sp);
      // The fiscal year to date: from the first month of the year that holds the chosen month.
      var Y = R.ytd;
      var startAbs = fiscalStart(m, S.settings.fy);
      var from = Math.max(0, startAbs - FIRST);
      var ms = [];
      for (var k = from; k <= m; k++) ms.push(k);
      var Ysum = sumsFor(ms);
      var yp = panel(Y[0], fill(Y[1], { a: monthYear(from), b: monthYear(m) }));
      var yt = el('div', 'fn-totals');
      [
        [Y[2], money(Ysum.inc)],
        [Y[3], money(Ysum.exp)],
        [Y[4], signed(Ysum.net)]
      ].forEach(function (x, i) {
        var d = el('div');
        d.appendChild(el('span', null, x[0]));
        var v = hold('b', null, x[1]);
        v.setAttribute('data-k', 'ytd-' + i);
        d.appendChild(v);
        yt.appendChild(d);
      });
      yp.appendChild(yt);
      if (startAbs < FIRST) yp.appendChild(el('p', 'fn-hint', R.ytdNote));
      pair.appendChild(yp);
      main.appendChild(pair);

      var tp = panel(R.table, fill(R.compare, { a: label(cur), b: label(prev) }));
      var cmp = el('div', 'fn-cmp');
      cmp.setAttribute('role', 'table');
      cmp.setAttribute('aria-label', T.pages.reports);
      function row(cells, opts) {
        var r = el('div', 'fn-cmp-row');
        r.setAttribute('role', 'row');
        if (opts)
          Object.keys(opts).forEach(function (k) {
            r.setAttribute('data-' + k, 'true');
          });
        cells.forEach(function (c, i) {
          var n = typeof c === 'string' ? el('span', null, c) : c;
          n.setAttribute('role', opts && opts.head ? 'columnheader' : i ? 'cell' : 'rowheader');
          if (i === 2) n.setAttribute('data-col', 'prev');
          r.appendChild(n);
        });
        cmp.appendChild(r);
      }
      row(R.head.slice(), { head: true });
      row([R.income, money(A.inc), P ? money(P.inc) : U.none, delta(A.inc, P ? P.inc : 0, true)], { strong: true });
      EXP.forEach(function (c) {
        var nm = el('span');
        var dt = el('span', 'fn-dot');
        dt.setAttribute('data-c', c);
        nm.appendChild(dt);
        nm.appendChild(el('span', null, T.cats[c]));
        row([nm, money(A.cats[c]), P ? money(P.cats[c]) : U.none, delta(A.cats[c], P ? P.cats[c] : 0, false)], {
          sub: true
        });
      });
      row([R.expenses, money(A.exp), P ? money(P.exp) : U.none, delta(A.exp, P ? P.exp : 0, false)], { strong: true });
      row([R.net, signed(A.net), P ? signed(P.net) : U.none, delta(A.net, P ? P.net : 0, true)], { strong: true });
      var mA = A.inc ? A.net / A.inc : 0;
      var mP = P && P.inc ? P.net / P.inc : 0;
      var md = el('span', 'fn-delta');
      if (P && P.inc) {
        var diff = Math.round((mA - mP) * 1000) / 10;
        md.setAttribute('data-tone', diff >= 0 ? 'up' : 'down');
        md.textContent = (diff >= 0 ? '▲ ' : '▼ ') + num(Math.abs(diff), { maximumFractionDigits: 1 });
      } else md.textContent = U.none;
      row([R.margin, pct(mA), P && P.inc ? pct(mP) : U.none, md]);
      tp.appendChild(cmp);
      main.appendChild(tp);
    }

    /* ---------- settings ---------- */

    function settings() {
      var G = T.settings;
      main.appendChild(heading(T.pages.settings, null, null));
      var wrap = el('section', 'fn-panel');
      wrap.appendChild(
        tabs(G.tabs, S.stab, 'stab-', function (i) {
          ctx.set({ stab: i, errors: {} });
        })
      );
      var body = el('div', 'fn-form');
      body.setAttribute('role', 'tabpanel');
      body.setAttribute('aria-label', G.tabs[S.stab]);
      var d = S.setDraft || {
        currency: S.settings.currency,
        fy: S.settings.fy,
        name: S.settings.name == null ? ctx.brand : S.settings.name,
        vat: S.settings.vat == null ? G.vatValue : S.settings.vat,
        threshold: S.settings.threshold
      };
      function keepDraft(patch, redraw) {
        var next = Object.assign({}, S.setDraft || d, patch);
        if (redraw) ctx.set({ setDraft: next });
        else ctx.keep({ setDraft: next });
      }
      if (S.stab === 0) {
        var row = el('div', 'fn-row2');
        row.appendChild(
          field(
            G.name,
            input('set-name', d.name, function (v) {
              keepDraft({ name: v });
            }),
            S.errors.name ? U.required : null
          )
        );
        var vat = input(
          'set-vat',
          d.vat,
          function (v) {
            keepDraft({ vat: v });
          },
          'text',
          true
        );
        vat.setAttribute('inputmode', 'numeric');
        row.appendChild(field(G.vat, vat, S.errors.vat ? G.badVat : null));
        body.appendChild(row);
        var row2 = el('div', 'fn-row2');
        row2.appendChild(
          field(
            G.currency,
            select(
              'set-currency',
              G.currencies.map(function (c, i) {
                return [i, c];
              }),
              d.currency,
              function (v) {
                keepDraft({ currency: Number(v) }, true);
              }
            ),
            null,
            d.currency
              ? fill(G.rate, { c: T.cur[d.currency], r: num(RATES[d.currency], { maximumFractionDigits: 3 }) })
              : G.base
          )
        );
        row2.appendChild(
          field(
            G.fy,
            select(
              'set-fy',
              T.months.map(function (mn, i) {
                return [i, mn];
              }),
              d.fy,
              function (v) {
                keepDraft({ fy: Number(v) }, true);
              }
            ),
            null,
            fill(G.fyHint, { a: fiscalParts(d.fy)[0], b: fiscalParts(d.fy)[1] })
          )
        );
        body.appendChild(row2);
        var acts = el('div', 'fn-actions');
        acts.appendChild(
          primary(U.saveChanges, 'set-save', function () {
            var cur2 = S.setDraft || d;
            var errors = {};
            var digits = String(cur2.vat).replace(/[٠-٩]/g, function (c) {
              return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));
            });
            if (!String(cur2.name).trim()) errors.name = true;
            if (!/^3\d{13}3$/.test(digits.replace(/\s/g, ''))) errors.vat = true;
            if (errors.name || errors.vat)
              return ctx.set({ errors: errors, focus: errors.name ? 'set-name' : 'set-vat' });
            ctx.set(function (s) {
              s.settings = Object.assign({}, s.settings, {
                currency: cur2.currency,
                fy: cur2.fy,
                name: String(cur2.name).trim() === ctx.brand ? null : String(cur2.name).trim(),
                vat: digits.replace(/\s/g, '') === G.vatValue ? null : digits.replace(/\s/g, '')
              });
              s.setDraft = null;
              s.errors = {};
            });
            toast('saved');
          })
        );
        body.appendChild(acts);
      } else {
        var list = el('ul', 'fn-settings-list');
        G.notify.forEach(function (n, i) {
          var li = el('li');
          var r = el('div', 'fn-switch-row');
          var tx = el('span');
          tx.appendChild(el('strong', null, n[0]));
          tx.appendChild(el('small', null, n[1]));
          r.appendChild(tx);
          r.appendChild(
            toggle('notify-' + i, S.settings.notify[i], n[0], function () {
              ctx.set(function (s) {
                var nn = s.settings.notify.slice();
                nn[i] = !nn[i];
                s.settings = Object.assign({}, s.settings, { notify: nn });
              });
            })
          );
          li.appendChild(r);
          list.appendChild(li);
        });
        body.appendChild(list);
        var th = input('set-threshold', d.threshold, function (v) {
          keepDraft({ threshold: v });
        });
        th.setAttribute('inputmode', 'decimal');
        th.disabled = !S.settings.notify[2];
        body.appendChild(field(fill(G.threshold, { c: unit }), th, S.errors.threshold ? U.badAmount : null));
        var na = el('div', 'fn-actions');
        na.appendChild(
          primary(U.saveChanges, 'notify-save', function () {
            var cur2 = S.setDraft || d;
            if (S.settings.notify[2] && !(parseNum(cur2.threshold) > 0))
              return ctx.set({ errors: { threshold: true }, focus: 'set-threshold' });
            ctx.set(function (s) {
              s.settings = Object.assign({}, s.settings, { threshold: String(cur2.threshold) });
              s.setDraft = null;
              s.errors = {};
            });
            toast('saved');
          })
        );
        body.appendChild(na);
      }
      wrap.appendChild(body);
      main.appendChild(wrap);
    }

    if (S.page === 'transactions') transactions();
    else if (S.page === 'budgets') budgets();
    else if (S.page === 'invoices') invoicesPage();
    else if (S.page === 'reports') reports();
    else if (S.page === 'settings') settings();
    else overview();
    root.appendChild(main);

    /* ---------- overlays ---------- */

    function veil(close, animate) {
      var v = el('div', 'fn-veil');
      if (animate) v.setAttribute('data-anim', '');
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function sidePanel(title, k) {
      var v = veil(function () {
        closeLayer({ tx: null, inv: null });
      }, anim === 'panel');
      var p = el('aside', 'fn-sheet');
      if (anim === 'panel') p.setAttribute('data-anim', '');
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-modal', 'true');
      p.setAttribute('aria-labelledby', 'fn-sheet-title');
      var head = el('div', 'fn-sheet-bar');
      var h = el('h3', null, title);
      h.id = 'fn-sheet-title';
      head.appendChild(h);
      head.appendChild(
        ib('', 'panel-close', 'close', U.close, function () {
          closeLayer({ tx: null, inv: null });
        })
      );
      p.appendChild(head);
      var body = el('div', 'fn-sheet-body');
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
      }, anim === 'dialog');
      wrap.classList.add('fn-modal-wrap');
      var m = el('div', 'fn-modal');
      if (anim === 'dialog') m.setAttribute('data-anim', '');
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'fn-modal-title');
      m.setAttribute('data-scroll', k);
      var head = el('div', 'fn-modal-head');
      var h = el('h3', null, title);
      h.id = 'fn-modal-title';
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
    function facts(rows) {
      var l = el('ul', 'fn-facts');
      rows.forEach(function (r) {
        var li = el('li');
        li.appendChild(el('span', null, r[0]));
        var v = typeof r[1] === 'string' ? el('b', null, r[1]) : r[1];
        li.appendChild(v);
        l.appendChild(li);
      });
      return l;
    }

    if (S.drawer) {
      var dv = veil(function () {
        ctx.set({ drawer: false, focus: 'fold' });
      }, anim === 'drawer');
      var drawer = el('nav', 'fn-drawer');
      if (anim === 'drawer') drawer.setAttribute('data-anim', '');
      drawer.setAttribute('aria-label', T.sections[1]);
      var dh = el('div', 'fn-drawer-head');
      dh.appendChild(brand());
      dh.appendChild(
        ib('', 'drawer-close', 'close', U.close, function () {
          ctx.set({ drawer: false, focus: 'fold' });
        })
      );
      drawer.appendChild(dh);
      var dt = el('p', 'fn-side-title', T.sections[0]);
      dt.setAttribute('aria-hidden', 'true');
      drawer.appendChild(dt);
      drawer.appendChild(accountList('dacct-', true));
      var dn = el('p', 'fn-side-title', T.sections[1]);
      dn.setAttribute('aria-hidden', 'true');
      drawer.appendChild(dn);
      drawer.appendChild(nav('drawer-', true));
      drawer.appendChild(fyBox());
      dv.appendChild(drawer);
      trap(drawer);
      ctx.layer.appendChild(dv);
    }

    // A transaction's details: the facts, its category, the receipt (or a way to attach one) and notes.
    var openTx =
      S.tx != null
        ? all.filter(function (t) {
            return t.id === S.tx;
          })[0]
        : null;
    if (openTx) {
      var D = T.detail;
      var t = openTx;
      var sp = sidePanel(payee(t), 'tx');
      var bd = sp.body;
      var am = el('div', 'fn-detail-amount');
      var big = el('p', 'fn-big');
      var an = amountNode(t);
      big.appendChild(an);
      am.appendChild(big);
      var pills = el('div', 'fn-actions');
      pills.appendChild(pill(t.type === 'income' ? 'income' : null, T.types[t.type]));
      pills.appendChild(pill('ok', D.cleared));
      am.appendChild(pills);
      bd.appendChild(am);
      var catNode = catSelect(t, 'panel-cat');
      bd.appendChild(
        facts([
          [D.date, datedYear(t.m, t.d)],
          [D.account, T.accounts[t.acct][0] + (t.to ? ' · ' + fill(T.tx.toAcct, { a: T.accounts[t.to][0] }) : '')],
          [D.category, catNode],
          [D.ref, bdi('TRX-' + (240000 + t.id * 37))],
          [D.recurring, t.recurring ? D.monthly : D.once]
        ])
      );
      bd.appendChild(el('h4', 'fn-sub', D.receipt));
      if (hasReceipt(t)) {
        var sub = Math.round((t.amount / (1 + VAT)) * 100) / 100;
        var rc = el('div', 'fn-receipt');
        if (anim === 'receipt') rc.setAttribute('data-anim', '');
        rc.appendChild(el('strong', null, payee(t)));
        rc.appendChild(el('small', null, D.receiptTitle));
        rc.appendChild(
          rich('small', null, T.invoices.doc.vatNo + ': {v}', {
            v: bdi('3' + String(10203040506 + t.id * 7919).slice(0, 13) + '3')
          })
        );
        rc.appendChild(el('hr'));
        [
          [D.receiptNo, bdi('SIN-' + (52000 + t.id * 7))],
          [D.date, datedYear(t.m, t.d)]
        ].forEach(function (r) {
          var row = el('div', 'fn-receipt-row');
          row.appendChild(el('span', null, r[0]));
          row.appendChild(typeof r[1] === 'string' ? el('span', null, r[1]) : r[1]);
          rc.appendChild(row);
        });
        rc.appendChild(el('hr'));
        [
          [D.receiptSub, sub],
          [D.receiptVat, t.amount - sub],
          [D.receiptTotal, t.amount]
        ].forEach(function (r, i) {
          var row = el('div', 'fn-receipt-row');
          if (i === 2) row.setAttribute('data-total', 'true');
          row.appendChild(el('span', null, r[0]));
          row.appendChild(hold('b', null, money(r[1])));
          rc.appendChild(row);
        });
        var qr = el('div', 'fn-qr');
        qr.setAttribute('role', 'img');
        qr.setAttribute('aria-label', D.receiptQr);
        for (var r = 0; r < 11; r++)
          for (var c = 0; c < 11; c++) {
            var corner = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
            var gap = (r <= 3 && c <= 3) || (r <= 3 && c >= 7) || (r >= 7 && c <= 3);
            var on = corner || (!gap && (r * 31 + c * 17 + t.id * 13) % 7 < 3);
            var cell = el('span');
            if (on) cell.setAttribute('data-on', 'true');
            qr.appendChild(cell);
          }
        rc.appendChild(qr);
        rc.appendChild(el('small', null, D.receiptThanks));
        bd.appendChild(rc);
        bd.appendChild(
          b('fn-alt', 'receipt-dl', D.download, function () {
            toast('downloaded');
          })
        );
      } else if (S.uploading === t.id) {
        var up = el('div', 'fn-upload');
        up.setAttribute('role', 'status');
        up.appendChild(el('span', null, D.uploading));
        up.appendChild(meter(1));
        bd.appendChild(up);
      } else {
        var nr = el('div', 'fn-noreceipt');
        nr.appendChild(el('span', null, D.noReceipt));
        nr.appendChild(
          b('fn-alt', 'attach', D.attach, function () {
            var id = t.id;
            ctx.set({ uploading: id, focus: 'panel-close' });
            ctx.later(1100, function (s) {
              s.receipts = Object.assign({}, s.receipts);
              s.receipts[id] = true;
              s.uploading = null;
              s.anim = 'receipt';
              s.focus = 'receipt-dl';
              s.toastN += 1;
              s.toast = { k: 'attached', v: {}, id: s.toastN, undo: false };
              var tid = s.toastN;
              ctx.later(5000, function (s2) {
                if (s2.toast && s2.toast.id === tid) s2.toast = null;
              });
            });
          })
        );
        bd.appendChild(nr);
      }
      var note = el('textarea', 'fn-input');
      note.value = S.notes[t.id] || '';
      note.setAttribute('data-k', 'tx-note');
      keyed['tx-note'] = note;
      note.addEventListener('input', function () {
        var v = note.value;
        var id = t.id;
        ctx.keep(function (s) {
          s.notes = Object.assign({}, s.notes);
          s.notes[id] = v;
        });
      });
      bd.appendChild(field(D.notes, note, null, D.notesHint));
      var foot = el('div', 'fn-sheet-foot');
      foot.appendChild(
        b('fn-alt', 'tx-duplicate', D.duplicate, function () {
          var id = nextId();
          var copy = Object.assign({}, t, { id: id, receipt: false });
          delete copy.bill;
          delete copy.inv;
          ctx.set(function (s) {
            s.added = s.added.concat([copy]);
            s.tx = id;
            s.undo = { drop: [id] };
            s.focus = 'panel-close';
          });
          toast('duplicated', null, true);
        })
      );
      var del = b('fn-alt', 'tx-remove', D.remove, function () {
        removeTx([t.id], true);
      });
      del.setAttribute('data-tone', 'danger');
      foot.appendChild(del);
      sp.panel.appendChild(foot);
    }

    // An invoice as the client gets it.
    var openInv =
      S.inv != null
        ? invoices.filter(function (v) {
            return v.n === S.inv;
          })[0]
        : null;
    if (openInv) {
      var I = T.invoices;
      var Dc = I.doc;
      var v = openInv;
      var ip = sidePanel(Dc.title + ' INV-' + v.n, 'inv');
      ip.panel.querySelector('h3').textContent = '';
      ip.panel.querySelector('h3').appendChild(rich('span', null, Dc.title + ' {n}', { n: invNo(v.n) }));
      var doc = el('div', 'fn-doc');
      var dhd = el('div', 'fn-doc-head');
      var from = el('div');
      from.appendChild(el('strong', null, businessName));
      from.appendChild(el('small', null, T.business));
      from.appendChild(
        rich('small', null, Dc.vatNo + ': {v}', {
          v: bdi(S.settings.vat == null ? T.settings.vatValue : S.settings.vat)
        })
      );
      dhd.appendChild(from);
      dhd.appendChild(pill(v.status, I.statuses[v.status]));
      doc.appendChild(dhd);
      doc.appendChild(
        facts([
          [Dc.to, T.clients[v.c]],
          [Dc.issued, datedYear(v.issued[0], v.issued[1])],
          [Dc.due, datedYear(v.due[0], v.due[1])]
        ])
      );
      var tb = el('table');
      var thr = el('tr');
      [Dc.item, Dc.qty, Dc.price, Dc.sum].forEach(function (h) {
        thr.appendChild(el('th', null, h));
      });
      var th = el('thead');
      th.appendChild(thr);
      tb.appendChild(th);
      var tbb = el('tbody');
      v.lines.forEach(function (l) {
        var tr = el('tr');
        tr.appendChild(el('td', null, l.d));
        tr.appendChild(el('td', null, num(l.q)));
        tr.appendChild(hold('td', null, money(l.p)));
        tr.appendChild(hold('td', null, money(l.q * l.p)));
        tbb.appendChild(tr);
      });
      tb.appendChild(tbb);
      doc.appendChild(tb);
      var sums = el('ul', 'fn-sums');
      [
        [Dc.subtotal, v.sub],
        [Dc.vat, v.vat],
        [Dc.total, v.total]
      ].forEach(function (r, i) {
        var li = el('li');
        if (i === 2) li.setAttribute('data-total', 'true');
        li.appendChild(el('span', null, r[0]));
        li.appendChild(hold('b', null, money(r[1])));
        sums.appendChild(li);
      });
      doc.appendChild(sums);
      ip.body.appendChild(doc);
      var ifoot = el('div', 'fn-sheet-foot');
      if (v.status === 'draft')
        ifoot.appendChild(
          primary(I.send, 'inv-panel-send', function () {
            sendInvoice(v);
          })
        );
      else if (v.status !== 'paid') {
        ifoot.appendChild(
          primary(I.markPaid, 'inv-panel-paid', function () {
            markPaid(v);
          })
        );
        ifoot.appendChild(
          b('fn-alt', 'inv-remind', I.remind, function () {
            toast('reminded', { i: v.n });
          })
        );
      }
      ifoot.appendChild(
        b('fn-alt', 'inv-pdf', Dc.pdf, function () {
          toast('downloaded');
        })
      );
      ip.panel.appendChild(ifoot);
    }

    function dialogKeys(box, cancelK, keys) {
      var a = el('div', 'fn-modal-actions');
      a.appendChild(
        b('fn-alt', cancelK, U.cancel, function () {
          closeLayer({ dialog: null, errors: {} });
        })
      );
      keys.forEach(function (k) {
        a.appendChild(k);
      });
      box.appendChild(a);
    }

    // A new transaction.
    if (S.dialog === 'add' && S.draft) {
      var A = T.add;
      var dm = modal(A.title, 'dlg-add');
      var dr = S.draft;
      var keepAdd = function (patch) {
        ctx.keep(function (s) {
          s.draft = Object.assign({}, s.draft, patch);
        });
      };
      var submit = function () {
        var d = S.draft;
        var amount = parseNum(d.amount);
        var who = String(d.payee || '').trim();
        var mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date || '');
        var mIdx = mt && Number(mt[1]) === YEAR ? Number(mt[2]) - 1 - FIRST : -1;
        var day = mt ? Number(mt[3]) : 0;
        var errors = {};
        if (!(amount > 0)) errors.amount = true;
        if (!(mIdx >= 0 && mIdx <= NOW && day >= 1 && day <= DAYS[mIdx])) errors.date = true;
        if (!who) errors.payee = true;
        if (errors.amount || errors.date || errors.payee)
          return ctx.set({
            errors: errors,
            focus: errors.amount ? 'add-amount' : errors.date ? 'add-date' : 'add-payee'
          });
        var id = nextId();
        var base = Math.round(amount * rate * 100) / 100;
        var nt = {
          id: id,
          m: mIdx,
          d: day,
          type: d.kind ? 'income' : 'expense',
          cat: d.cat,
          acct: d.acct,
          amount: base,
          t: who,
          recurring: !!d.recurring
        };
        ctx.set(function (s) {
          s.added = s.added.concat([nt]);
          if (d.recurring && !d.kind)
            s.billsAdded = s.billsAdded.concat([{ t: who, amount: base, acct: d.acct, cat: d.cat, d: day }]);
          s.dialog = null;
          s.errors = {};
          s.q = '';
          s.ftype = 0;
          s.fcat = 'all';
          s.sort = 'date';
          s.dir = -1;
          s.pageNo = 0;
          s.fdate = mIdx === s.month ? 0 : 2;
          if (s.acct !== 'all' && s.acct !== d.acct) s.acct = 'all';
          s.focus = s.page === 'transactions' ? 'open-' + id : s.opener;
        });
        toast('added');
      };
      var kf = el('div', 'fn-field');
      kf.appendChild(el('span', null, A.kind));
      kf.appendChild(
        seg(
          A.kinds,
          dr.kind,
          'add-kind-',
          function (i) {
            ctx.set(function (s) {
              s.draft = Object.assign({}, s.draft, { kind: i, cat: i ? 'sales' : 'supplies' });
            });
          },
          A.kind
        )
      );
      dm.appendChild(kf);
      var r1 = el('div', 'fn-row2');
      var amt = input('add-amount', dr.amount, function (v2) {
        keepAdd({ amount: v2 });
      });
      amt.setAttribute('inputmode', 'decimal');
      amt.setAttribute('autocomplete', 'off');
      r1.appendChild(field(fill(A.amount, { c: unit }), amt, S.errors.amount ? U.badAmount : null));
      var dt2 = input(
        'add-date',
        dr.date,
        function (v2) {
          keepAdd({ date: v2 });
        },
        'date'
      );
      dt2.min = YEAR + '-06-01';
      dt2.max = YEAR + '-11-30';
      r1.appendChild(
        field(A.date, dt2, S.errors.date ? fill(U.badDate, { a: datedYear(0, 1), b: datedYear(NOW, DAYS[NOW]) }) : null)
      );
      dm.appendChild(r1);
      var payeeIn = input('add-payee', dr.payee, function (v2) {
        keepAdd({ payee: v2 });
      });
      payeeIn.placeholder = A.payeeHint;
      payeeIn.setAttribute('autocomplete', 'off');
      dm.appendChild(field(A.payee, payeeIn, S.errors.payee ? U.required : null));
      var r2 = el('div', 'fn-row2');
      r2.appendChild(
        field(
          A.category,
          select('add-cat', catOptions(dr.kind ? 'income' : 'expense'), dr.cat, function (v2) {
            keepAdd({ cat: v2 });
          })
        )
      );
      r2.appendChild(
        field(
          A.account,
          select(
            'add-acct',
            ['current', 'savings', 'card'].map(function (x) {
              return [x, T.accounts[x][0]];
            }),
            dr.acct,
            function (v2) {
              keepAdd({ acct: v2 });
            }
          )
        )
      );
      dm.appendChild(r2);
      var rr = el('div', 'fn-switch-row');
      var rt = el('span');
      rt.appendChild(el('strong', null, A.recurring));
      rt.appendChild(el('small', null, A.recurringHint));
      rr.appendChild(rt);
      rr.appendChild(
        toggle('add-recurring', !!dr.recurring, A.recurring, function () {
          ctx.set(function (s) {
            s.draft = Object.assign({}, s.draft, { recurring: !s.draft.recurring });
          });
        })
      );
      dm.appendChild(rr);
      [amt, dt2, payeeIn].forEach(function (n) {
        n.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });
      });
      dialogKeys(dm, 'add-cancel', [primary(A.go, 'add-go', submit)]);
    }

    // A new invoice: its lines add up as they are typed, with VAT.
    if (S.dialog === 'invoice' && S.invDraft) {
      var Cc = T.invoices.create;
      var Dd = T.invoices.doc;
      var im = modal(Cc.title, 'dlg-inv');
      im.setAttribute('data-wide', 'true');
      var idr = S.invDraft;
      var ir = el('div', 'fn-row2');
      ir.appendChild(
        field(
          Cc.client,
          select(
            'inv-client',
            [[-1, Cc.pickClient]].concat(
              T.clients.map(function (c, i) {
                return [i, c];
              })
            ),
            idr.c,
            function (v2) {
              ctx.keep(function (s) {
                s.invDraft.c = Number(v2);
              });
            }
          ),
          S.errors.client ? U.required : null
        )
      );
      ir.appendChild(
        field(
          Cc.due,
          select(
            'inv-due',
            Cc.dues.map(function (x, i) {
              return [i, x];
            }),
            idr.due,
            function (v2) {
              ctx.keep(function (s) {
                s.invDraft.due = Number(v2);
              });
            }
          )
        )
      );
      im.appendChild(ir);
      im.appendChild(el('h4', 'fn-sub', Cc.lines));
      var lines = el('div', 'fn-lines');
      var hd = el('div', 'fn-line-row');
      hd.setAttribute('data-head', 'true');
      hd.setAttribute('aria-hidden', 'true');
      [Cc.descShort, Cc.qtyShort, Cc.priceShort, Dd.sum, ''].forEach(function (h) {
        hd.appendChild(el('span', null, h));
      });
      lines.appendChild(hd);
      var sumNodes = [];
      var bad = S.errors.bad || {};
      idr.lines.forEach(function (l, i) {
        var row = el('div', 'fn-line-row');
        var nn = num(i + 1);
        [
          ['d', 'ln-d-', Cc.desc, 'text'],
          ['q', 'ln-q-', Cc.qty, 'decimal'],
          ['p', 'ln-p-', Cc.price, 'decimal']
        ].forEach(function (f) {
          var n = input(f[1] + i, l[f[0]], function (v2) {
            ctx.keep(function (s) {
              s.invDraft.lines[i][f[0]] = v2;
            });
            updateSums();
          });
          if (f[3] === 'decimal') n.setAttribute('inputmode', 'decimal');
          n.setAttribute('autocomplete', 'off');
          n.setAttribute('aria-label', fill(f[2], { n: nn, c: unit }));
          if (bad[i] && bad[i][f[0]]) n.setAttribute('aria-invalid', 'true');
          row.appendChild(n);
        });
        var ls = el('span', 'fn-line-sum');
        ls.setAttribute('aria-live', 'polite');
        sumNodes.push(ls);
        row.appendChild(ls);
        var rm = ib('', 'ln-x-' + i, 'close', fill(Cc.removeLine, { n: nn }), function () {
          ctx.set(function (s) {
            s.invDraft = Object.assign({}, s.invDraft, {
              lines: s.invDraft.lines.filter(function (x, j) {
                return j !== i;
              })
            });
            s.errors = {};
            s.focus = 'ln-add';
          });
        });
        rm.disabled = idr.lines.length === 1;
        row.appendChild(rm);
        lines.appendChild(row);
      });
      im.appendChild(lines);
      if (S.errors.lines) {
        var le = el('p', 'fn-error', Cc.badLine);
        le.setAttribute('role', 'alert');
        im.appendChild(le);
      }
      var addLine = b('fn-alt', 'ln-add', null, function () {
        var n = S.invDraft.lines.length;
        ctx.set(function (s) {
          s.invDraft = Object.assign({}, s.invDraft, { lines: s.invDraft.lines.concat([{ d: '', q: '1', p: '' }]) });
          s.focus = 'ln-d-' + n;
        });
      });
      addLine.appendChild(ctx.icon('plus'));
      addLine.appendChild(el('span', null, Cc.addLine));
      addLine.style.justifySelf = 'start';
      im.appendChild(addLine);
      var totals = el('ul', 'fn-sums');
      totals.setAttribute('data-k', 'inv-sums');
      var totalNodes = [];
      [Dd.subtotal, Dd.vat, Dd.total].forEach(function (lbl, i) {
        var li = el('li');
        if (i === 2) li.setAttribute('data-total', 'true');
        li.appendChild(el('span', null, lbl));
        var bn = el('b');
        bn.setAttribute('data-k', ['inv-sub', 'inv-vat', 'inv-total'][i]);
        totalNodes.push(bn);
        li.appendChild(bn);
        totals.appendChild(li);
      });
      im.appendChild(totals);
      var updateSums = function () {
        var subT = 0;
        S.invDraft.lines.forEach(function (l, i) {
          var q2 = parseNum(l.q) || 0;
          var p2 = parseNum(l.p) || 0;
          subT += q2 * p2;
          if (sumNodes[i]) sumNodes[i].replaceChildren(money(q2 * p2 * rate));
        });
        var vatT = Math.round(subT * VAT * 100) / 100;
        totalNodes[0].replaceChildren(money(subT * rate));
        totalNodes[1].replaceChildren(money(vatT * rate));
        totalNodes[2].replaceChildren(money((subT + vatT) * rate));
      };
      updateSums();
      var create = function (status) {
        var d = S.invDraft;
        var errors = {};
        var badMap = {};
        if (!(d.c >= 0)) errors.client = true;
        var good = d.lines.map(function (l, i) {
          var q2 = parseNum(l.q);
          var p2 = parseNum(l.p);
          var e = { d: !String(l.d).trim(), q: !(q2 > 0), p: !(p2 > 0) };
          if (e.d || e.q || e.p) badMap[i] = e;
          return { d: String(l.d).trim(), q: q2, p: Math.round(p2 * rate * 100) / 100 };
        });
        if (Object.keys(badMap).length) {
          errors.lines = true;
          errors.bad = badMap;
        }
        if (errors.client || errors.lines) {
          var firstBad = Object.keys(badMap)[0];
          var fk = errors.client
            ? 'inv-client'
            : 'ln-' + (badMap[firstBad].d ? 'd' : badMap[firstBad].q ? 'q' : 'p') + '-' + firstBad;
          return ctx.set({ errors: errors, focus: fk });
        }
        var n =
          invoices.reduce(function (mx, x) {
            return Math.max(mx, x.n);
          }, 0) + 1;
        var due = [
          [NOW, TODAY],
          [6, 15],
          [6, 30]
        ][d.due] || [6, 30];
        ctx.set(function (s) {
          s.invAdded = s.invAdded.concat([{ n: n, c: d.c, due: due, lines: good, status: status }]);
          s.dialog = null;
          s.errors = {};
          s.itab = 0;
          s.focus = 'inv-open-' + n;
        });
        toast(status === 'sent' ? 'created' : 'drafted', { i: n });
      };
      dialogKeys(im, 'inv-cancel', [
        b('fn-alt', 'inv-draft', Cc.draft, function () {
          create('draft');
        }),
        primary(Cc.send, 'inv-create', function () {
          create('sent');
        })
      ]);
    }

    function drawToast() {
      if (!S.toast) return;
      var wrap = el('div', 'fn-toasts');
      var tt = el('div', 'fn-toast');
      tt.setAttribute('role', 'status');
      if (S.toast.id !== S.toastSeen) {
        tt.setAttribute('data-anim', '');
        S.toastSeen = S.toast.id;
      }
      tt.appendChild(ctx.icon('check'));
      var v = S.toast.v || {};
      var map = {};
      if (v.n != null) map.n = num(v.n);
      if (v.c) map.c = T.cats[v.c];
      if (v.p != null) map.p = billName(v.p);
      if (v.b != null) map.b = money(v.b);
      if (v.i != null) map.i = invNo(v.i);
      tt.appendChild(rich('span', null, T.toasts[S.toast.k], map));
      if (S.toast.undo && S.undo) tt.appendChild(b(null, 'toast-undo', U.undo, undoNow));
      wrap.appendChild(tt);
      ctx.layer.appendChild(wrap);
    }

    drawToast();
    focusLater();
    return root;
  }

  H.scenes.finance = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
