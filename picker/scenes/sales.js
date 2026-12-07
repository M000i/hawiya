/*
 * Preview scene «sales»: a B2B sales team's CRM (owner's request, 2026-11-30: five examples per project type, «an
 * experience close to 100%»). Browser: window.Hawiya.scenes.sales.
 *
 * Its own look: a compact rail of pages at the start edge and a light top navigation (search, tasks due today,
 * notifications, account) over each page's title and tabs. Every page does what it shows:
 *   - Overview: five numbers that count up, the quarter's quota as an arc (with where the team should be by today),
 *     revenue by month against the monthly target, lead sources, the funnel by stage and the reps' leaderboard. The
 *     team tabs filter all of it (after a short loading state); a rep's name opens the board with their deals.
 *   - Pipeline: a board of six stages with their counts and totals. A card is dragged to another stage with the
 *     pointer (a ghost follows it, the stage under it lights up, a line shows where it lands, the board scrolls near
 *     its edges) or moved from its «move to» menu (keyboard and touch). A won deal gets a short burst of confetti
 *     (none when motion is reduced); a lost one asks why. Board or list, filters by owner and value, search.
 *   - A deal's side panel: value, a stage stepper, the next step with its due date, contacts (call or email logs an
 *     activity), a note, the activity timeline with its filter, mark won or lost (with a reason), reopen.
 *   - A new deal dialog with checks; contacts (people and companies) with search and profile panels; today's tasks
 *     with check-off (undo in the toast), a quick add, and the header's badge that counts what is due.
 *   - Header: a global search with grouped results (arrow keys and Enter), notifications, the account menu with the
 *     keyboard shortcuts and signing out.
 * Narrow preview: the rail folds into a drawer, the header's menus span its width, the board scrolls sideways inside
 * its own pane (nothing else does).
 *
 * Sample content in both preview languages. Text-only DOM, logical properties, only the identity's CSS variables;
 * numbers through ctx.num. The state (scene.start) holds indexes, ids, booleans and what the user typed.
 *
 * Charts (add-ons batch 4): revenue, the quota arc, sources and the leaderboard take the identity's chart colors in
 * order (--color-chart-1 …), the bars and grid follow its chart and number style (the --chart-* variables, direct labels
 * over the months), and the five numbers are its number cards (ctx.kpi) with changes marked as the style marks them
 * (ctx.delta; a shorter sales cycle is good news) and the style's sparklines.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var PAGES = ['overview', 'pipeline', 'contacts', 'tasks'];
  var ICONS = { overview: 'home', pipeline: 'menu', contacts: 'user', tasks: 'check' };
  var STAGES = ['new', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
  var STEPS = ['new', 'qualified', 'proposal', 'negotiation', 'won'];
  var OPEN = ['new', 'qualified', 'proposal', 'negotiation'];
  var PROB = { new: 0.1, qualified: 0.25, proposal: 0.5, negotiation: 0.75, won: 1, lost: 0 };
  var TONE = {
    new: 'info',
    qualified: 'secondary',
    proposal: 'warning',
    negotiation: 'primary',
    won: 'success',
    lost: 'danger'
  };
  var KIND_ICON = {
    call: 'bell',
    email: 'arrow',
    meeting: 'user',
    note: 'menu',
    stage: 'chevron',
    won: 'check',
    lost: 'close',
    next: 'clock',
    reopen: 'undo'
  };
  var ACT_FILTER = [null, 'call', 'email', 'meeting', 'note'];
  var ACT_KIND = ['email', 'call', 'meeting', 'email', 'call', 'meeting'];
  var SEEDED = { new: 1, qualified: 2, proposal: 4, negotiation: 5, won: 6, lost: 3 };
  var DAY = 86400000;
  var TODAY = Date.UTC(2026, 10, 30);
  var QUARTER = [61, 92]; // days gone, days in the quarter (1 October to 31 December)
  var BANDS = [
    [0, Infinity],
    [0, 50000],
    [50000, 150000],
    [150000, Infinity]
  ];
  var CHART_MONTHS = [5, 6, 7, 8, 9, 10];

  // The reps: [team (1 Riyadh, 2 Jeddah, 3 Dammam), quarterly quota, won earlier this quarter, deals won earlier,
  // deals lost earlier]. The deals on the board add to these.
  var REPS = [
    [1, 900000, 640000, 5, 3],
    [1, 800000, 470000, 4, 4],
    [2, 750000, 560000, 5, 3],
    [2, 700000, 330000, 3, 4],
    [3, 650000, 455000, 4, 3],
    [3, 600000, 260000, 3, 4]
  ];
  // Companies: [employees, owner, web name].
  var COMPANIES = [
    [240, 1, 'nakheel'],
    [1200, 2, 'alrowad'],
    [850, 0, 'alsalama'],
    [380, 5, 'ofuq'],
    [520, 3, 'aljazeera'],
    [160, 1, 'bawabah'],
    [300, 3, 'sanabel'],
    [2400, 0, 'madar'],
    [450, 4, 'alshifa'],
    [610, 4, 'rimal'],
    [190, 2, 'waha'],
    [95, 0, 'sahab']
  ];
  // People: [company, mail name, mobile, last contact (days ago)].
  var PEOPLE = [
    [0, 'khalid', '+966 55 214 3380', 2],
    [0, 'haya', '+966 50 771 0942', 5],
    [1, 'saad', '+966 56 330 1189', 1],
    [2, 'munira', '+966 54 902 6611', 0],
    [2, 'tariq', '+966 55 618 2034', 7],
    [3, 'arwa', '+966 53 245 9070', 3],
    [4, 'yazeed', '+966 50 117 8823', 4],
    [5, 'abeer', '+966 55 840 3316', 9],
    [6, 'bandar', '+966 56 552 7148', 2],
    [7, 'rana', '+966 54 309 2257', 1],
    [8, 'hassan', '+966 53 678 4412', 6],
    [9, 'jawaher', '+966 55 931 0765', 12],
    [10, 'mishari', '+966 50 426 5598', 0],
    [11, 'dana', '+966 56 783 1924', 3]
  ];
  // Deals: [id, company, offer, value (SAR), stage, owner, contact, expected close (days from today), next step
  // (index, -1 none), next step due (days from today), lost reason (-1 none)].
  var DEALS = [
    [218, 10, 0, 36000, 'new', 2, 12, 51, 4, 2, -1],
    [217, 8, 3, 54000, 'new', 4, 10, 43, 4, 1, -1],
    [216, 6, 1, 22500, 'new', 3, 8, 28, 5, 0, -1],
    [215, 5, 4, 68000, 'qualified', 1, 7, 22, 2, 5, -1],
    [214, 3, 1, 41000, 'qualified', 5, 5, 18, 2, 0, -1],
    [213, 9, 0, 95000, 'qualified', 4, 11, 39, 6, 1, -1],
    [212, 1, 3, 186000, 'proposal', 2, 2, 15, 0, 0, -1],
    [211, 4, 4, 74000, 'proposal', 3, 6, 20, 1, 3, -1],
    [210, 11, 5, 18000, 'proposal', 0, 13, 10, 5, -1, -1],
    [209, 2, 0, 240000, 'negotiation', 0, 3, 12, 1, 0, -1],
    [208, 0, 2, 128000, 'negotiation', 1, 0, 5, 3, -1, -1],
    [207, 3, 2, 88000, 'negotiation', 5, 5, 8, 3, 2, -1],
    [206, 7, 6, 230000, 'won', 0, 9, -4, -1, 0, -1],
    [205, 4, 5, 24000, 'won', 3, 6, -12, -1, 0, -1],
    [204, 0, 4, 62000, 'won', 1, 1, -20, -1, 0, -1],
    [203, 10, 4, 45000, 'lost', 2, 12, -8, -1, 0, 1],
    [202, 9, 5, 15000, 'lost', 4, 11, -15, -1, 0, 0]
  ];
  // Tasks: [id, kind, text, deal, due (days from today), hour, minute, done].
  var TASKS = [
    [1, 'call', 0, 209, 0, 10, 0, false],
    [2, 'email', 1, 212, 0, 11, 30, false],
    [3, 'meeting', 2, 214, 0, 13, 0, false],
    [4, 'call', 3, 208, -1, 15, 30, false],
    [5, 'email', 4, 216, 0, 16, 0, false],
    [6, 'meeting', 5, 213, 1, 10, 30, false],
    [7, 'call', 6, 218, 2, 12, 0, false],
    [8, 'meeting', 7, 206, 3, 9, 30, false],
    [9, 'email', 8, 211, 0, 9, 0, true],
    [10, 'call', 6, 217, 0, 8, 30, true]
  ];
  // Revenue by month, June to October, per team; November is its base plus the won deals on the board.
  var REV = [
    [480000, 520000, 610000, 450000, 600000],
    [390000, 410000, 470000, 520000, 450000],
    [300000, 360000, 340000, 410000, 380000]
  ];
  var NOV = [510000, 440000, 335000];
  // New leads this quarter by source, per team.
  var SOURCES = [
    [42, 28, 19, 14, 9, 7],
    [35, 22, 16, 18, 6, 9],
    [24, 15, 11, 9, 8, 6]
  ];
  // The funnel this quarter (leads, qualified, proposal, negotiation), per team; won is counted.
  var FUNNEL = [
    [119, 64, 33, 19],
    [106, 58, 30, 17],
    [73, 41, 22, 12]
  ];
  var CYCLE = [34, 31, 36, 38];
  var CYCLE_D = [-3, -4, -1, 2];
  // Against last quarter, per team (all, Riyadh, Jeddah, Dammam): pipeline, won, win rate (points), average deal.
  var DELTA = [
    [0.12, 0.08, 0.03, -0.04],
    [0.18, 0.14, 0.05, 0.02],
    [0.07, 0.03, 0.01, -0.06],
    [0.05, -0.04, -0.02, -0.08]
  ];
  var SPARKS = [
    [5, 6, 6, 7, 6, 8, 8, 9],
    [3, 4, 4, 5, 6, 6, 7, 8],
    [6, 5, 6, 6, 7, 6, 7, 7],
    [8, 7, 8, 7, 6, 7, 6, 6],
    [9, 8, 8, 7, 7, 6, 6, 5]
  ];

  var TEXT = {
    ar: {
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
      app: 'المبيعات',
      nav: 'أقسام المبيعات',
      pages: { overview: 'نظرة عامة', pipeline: 'الصفقات', contacts: 'العملاء', tasks: 'المهام' },
      me: ['سلمى الدوسري', 'مديرة المبيعات', 'س', 'salma@example.com'],
      teams: ['كل الفرق', 'فريق الرياض', 'فريق جدة', 'فريق الدمام'],
      stages: {
        new: 'جديدة',
        qualified: 'مؤهَّلة',
        proposal: 'عرض السعر',
        negotiation: 'التفاوض',
        won: 'رابحة',
        lost: 'خاسرة'
      },
      reps: [
        ['ريم الشهري', 'ر'],
        ['فيصل القحطاني', 'ف'],
        ['نوف العتيبي', 'ن'],
        ['عمر الزهراني', 'ع'],
        ['لينا الحربي', 'ل'],
        ['ماجد السبيعي', 'م']
      ],
      companies: [
        ['شركة نخيل للتقنية', 'ن', 'التقنية', 'الرياض'],
        ['مجموعة الرواد اللوجستية', 'ر', 'النقل والخدمات اللوجستية', 'جدة'],
        ['مستشفى السلامة', 'س', 'الرعاية الصحية', 'الرياض'],
        ['شركة أفق للتعليم', 'أ', 'التعليم', 'الدمام'],
        ['مصنع الجزيرة للتغليف', 'ج', 'الصناعة', 'جدة'],
        ['بوابة العقار', 'ب', 'العقار', 'الرياض'],
        ['مطاعم سنابل', 'س', 'الأغذية والمطاعم', 'جدة'],
        ['مدار للاتصالات', 'م', 'الاتصالات', 'الرياض'],
        ['صيدليات الشفاء', 'ش', 'الصيدليات', 'الدمام'],
        ['رمال للمقاولات', 'ر', 'المقاولات', 'الدمام'],
        ['متاجر واحة', 'و', 'التجزئة', 'جدة'],
        ['سحاب للبرمجيات', 'س', 'التقنية', 'الرياض']
      ],
      people: [
        ['خالد المالكي', 'خ', 'مدير تقنية المعلومات'],
        ['هيا العنزي', 'ه', 'مديرة المشتريات'],
        ['سعد الغامدي', 'س', 'مدير العمليات'],
        ['منيرة القرني', 'م', 'مديرة الشؤون المالية'],
        ['طارق البلوي', 'ط', 'المدير التنفيذي'],
        ['أروى الشمري', 'أ', 'مديرة التحول الرقمي'],
        ['يزيد الحارثي', 'ي', 'مدير المصنع'],
        ['عبير المطيري', 'ع', 'مديرة التسويق'],
        ['بندر الجهني', 'ب', 'المالك'],
        ['رنا الخالدي', 'ر', 'مديرة المشتريات'],
        ['حسن العمري', 'ح', 'مدير الفروع'],
        ['جواهر السهلي', 'ج', 'مديرة المشاريع'],
        ['مشاري الرشيدي', 'م', 'مدير التجارة الإلكترونية'],
        ['دانة الفيفي', 'د', 'مديرة المنتج']
      ],
      offers: [
        'باقة الأعمال السنوية',
        'ترخيص لخمسين مستخدمًا',
        'تجديد العقد',
        'التوسعة إلى ثلاثة فروع',
        'خدمة الربط والتكامل',
        'تدريب الفريق',
        'رخصة المؤسسات'
      ],
      nexts: [
        'إرسال العرض المعدَّل',
        'اتصال لتأكيد الميزانية',
        'عرض توضيحي للمنتج',
        'متابعة توقيع العقد',
        'مكالمة تعرّف أولى',
        'إرسال عرض السعر',
        'اجتماع مع فريق المشتريات'
      ],
      acts: [
        'أُرسلت رسالة تعريفية إلى {name}',
        'مكالمة تعرّف مع {name} مدتها نصف ساعة',
        'عرض توضيحي للمنتج مع {name} وفريقه',
        'أُرسل عرض السعر إلى {name}',
        'مكالمة مع {name} حول السعر وشروط الدفع',
        'اجتماع توقيع العقد مع {name}'
      ],
      logged: {
        call: 'سُجّلت مكالمة مع {name}',
        email: 'أُرسلت رسالة إلى {name}',
        stage: 'نُقلت الصفقة إلى «{stage}»',
        won: 'رُبحت الصفقة',
        lost: 'خُسرت الصفقة: {reason}',
        next: 'الخطوة التالية: {text}',
        reopen: 'أُعيد فتح الصفقة'
      },
      tasks: [
        'اتصل بـ{person} لتأكيد الميزانية',
        'أرسل العرض المعدَّل إلى {company}',
        'قدّم العرض التوضيحي لفريق {company}',
        'تابع توقيع العقد مع {person}',
        'أرسل عرض السعر إلى {company}',
        'اجتماع مع فريق المشتريات في {company}',
        'مكالمة تعرّف أولى مع {person}',
        'اجتماع انطلاق المشروع مع {company}',
        'أرسل دراسة حالة إلى {person}',
        'تابع مع {person}'
      ],
      reasons: ['السعر', 'اختار منافسًا', 'لا ميزانية هذا العام', 'لم يُتخذ قرار', 'التوقيت غير مناسب'],
      sources: ['الموقع الإلكتروني', 'الإحالات', 'لينكدإن', 'المعارض والفعاليات', 'الشركاء', 'التواصل المباشر'],
      funnel: ['عملاء محتملون', 'مؤهَّلون', 'عرض سعر', 'تفاوض', 'رابحة'],
      plural: {
        deals: ['لا صفقات', 'صفقة واحدة', 'صفقتان', '{n} صفقات', '{n} صفقة'],
        days: ['لا أيام', 'يوم واحد', 'يومان', '{n} أيام', '{n} يومًا'],
        ago: ['اليوم', 'أمس', 'قبل يومين', 'قبل {n} أيام', 'قبل {n} يومًا'],
        points: ['دون تغيير', 'نقطة واحدة', 'نقطتان', '{n} نقاط', '{n} نقطة']
      },
      ui: {
        search: 'ابحث عن صفقة أو شخص أو شركة',
        searchShort: 'ابحث في كل شيء',
        keys: 'Ctrl K',
        results: ['الصفقات', 'الأشخاص', 'الشركات'],
        noResults: 'لا نتائج لـ«{q}»',
        menu: 'القائمة',
        dueToday: 'مستحقة اليوم',
        dueAria: 'المهام المستحقة اليوم: {n}',
        alerts: 'الإشعارات',
        markRead: 'تحديد الكل كمقروء',
        account: 'حسابك',
        close: 'إغلاق',
        cancel: 'إلغاء',
        save: 'احفظ',
        edit: 'عدّل',
        undo: 'تراجع',
        export: 'صدّر التقرير',
        exporting: 'جارٍ التصدير…',
        required: 'هذا الحقل مطلوب.',
        badValue: 'اكتب مبلغًا أكبر من صفر.',
        badDate: 'اختر تاريخًا.',
        loading: 'جارٍ التحميل…',
        you: 'أنت',
        justNow: 'الآن',
        today: 'اليوم',
        tomorrow: 'غدًا',
        overdue: 'متأخرة',
        vsLast: 'عن الربع السابق'
      },
      overview: {
        title: 'أداء المبيعات',
        lead: 'الربع الرابع {y} · باقٍ على نهايته {d}',
        teamsLabel: 'الفريق',
        kpis: ['قيمة المسار', 'المكسوب هذا الربع', 'نسبة الفوز', 'متوسط الصفقة', 'دورة البيع'],
        subs: [
          'المرجَّحة بالاحتمال: {v}',
          '{deals}',
          'من الصفقات المغلقة هذا الربع',
          'لكل صفقة رابحة',
          'من أول تواصل حتى الإغلاق'
        ],
        gauge: [
          'الهدف الربعي',
          'من الهدف',
          'المكسوب',
          'الهدف',
          'المفترض حتى اليوم',
          'المطلوب أسبوعيًا',
          'تجاوز الفريق هدفه، أحسنتم!'
        ],
        revenue: ['الإيرادات حسب الشهر', 'الإيرادات', 'الهدف الشهري', 'الهدف', 'من الهدف'],
        sources: ['مصادر العملاء المحتملين', 'هذا الربع: {n}'],
        funnel: ['التحويل بين المراحل', 'من عميل محتمل إلى صفقة رابحة: {p}', 'انتقل {p}'],
        leaders: ['ترتيب الفريق', 'حسب المكسوب من الهدف', 'اعرض صفقات {name}', '{p} من الهدف']
      },
      pipeline: {
        title: 'مسار الصفقات',
        lead: 'المفتوحة: {deals} · بقيمة {v} · المرجَّحة {w}',
        views: ['اللوحة', 'القائمة'],
        viewsLabel: 'طريقة العرض',
        search: 'ابحث في الصفقات',
        owner: 'المسؤول',
        owners: 'كل المسؤولين',
        value: 'القيمة',
        bands: ['أي قيمة', 'أقل من {a}', 'من {a} إلى {b}', 'أكثر من {b}'],
        clear: 'امسح التصفية',
        add: 'صفقة جديدة',
        addTo: 'أضف صفقة إلى «{stage}»',
        board: 'لوحة الصفقات',
        hint: 'اسحب البطاقة إلى مرحلة أخرى، أو انقلها من زر السهم.',
        dropHere: 'اسحب صفقة إلى هنا',
        none: 'لا صفقات تطابق التصفية.',
        moveTo: 'انقل «{name}» إلى مرحلة أخرى',
        moveHead: 'انقل إلى',
        openDeal: 'افتح الصفقة',
        likely: 'احتمال {p}',
        closes: 'الإغلاق {d}',
        head: ['الصفقة', 'المرحلة', 'القيمة', 'المسؤول', 'الإغلاق المتوقع', 'الخطوة التالية'],
        sortBy: 'رتّب حسب {name}',
        total: 'الإجمالي: {deals}'
      },
      deal: {
        value: 'القيمة',
        stage: 'المرحلة',
        owner: 'المسؤول',
        close: 'الإغلاق المتوقع',
        likely: 'احتمال الفوز',
        steps: 'مراحل الصفقة',
        toStage: 'انقل إلى «{stage}»',
        next: 'الخطوة التالية',
        noNext: 'لا خطوة تالية بعد.',
        setNext: 'حدّد الخطوة التالية',
        nextText: 'ما الخطوة؟',
        nextDue: 'موعدها',
        people: 'جهات الاتصال',
        noPeople: 'لا جهات اتصال لهذه الشركة بعد.',
        call: 'اتصل بـ{name}',
        email: 'راسل {name}',
        note: 'ملاحظة',
        notePh: 'ماذا حدث؟ وعلى ماذا اتفقتم؟',
        noteAdd: 'أضف الملاحظة',
        noteEmpty: 'اكتب الملاحظة أولًا.',
        activity: 'سجل النشاط',
        filters: ['الكل', 'المكالمات', 'الرسائل', 'الاجتماعات', 'الملاحظات'],
        filtersLabel: 'نوع النشاط',
        noActs: 'لا نشاط من هذا النوع بعد.',
        won: 'علّمها رابحة',
        lost: 'علّمها خاسرة',
        reopen: 'أعد فتح الصفقة',
        wonOn: 'رُبحت في {d}',
        lostWhy: 'خُسرت · السبب: {r}',
        by: '{name} · {when}'
      },
      lost: {
        title: 'لماذا خُسرت الصفقة؟',
        lead: 'صفقة «{name}». يساعدك السبب على فهم ما يتكرر في الصفقات الخاسرة.',
        reason: 'السبب',
        choose: 'اختر سببًا',
        err: 'اختر سبب الخسارة.',
        details: 'تفاصيل (اختياري)',
        go: 'علّمها خاسرة'
      },
      newDeal: {
        title: 'صفقة جديدة',
        company: 'الشركة',
        companyPh: 'مثل: شركة نخيل للتقنية',
        name: 'اسم الصفقة',
        namePh: 'مثل: اشتراك سنوي للفريق',
        value: 'القيمة (ريال)',
        stage: 'المرحلة',
        owner: 'المسؤول',
        close: 'الإغلاق المتوقع (اختياري)',
        add: 'أضف الصفقة'
      },
      contacts: {
        title: 'العملاء',
        lead: 'الأشخاص والشركات التي تبيع لها.',
        tabs: ['الأشخاص', 'الشركات'],
        search: 'ابحث بالاسم أو الشركة',
        people: ['الاسم', 'الشركة', 'البريد الإلكتروني', 'الجوال', 'المسؤول', 'آخر تواصل'],
        firms: ['الشركة', 'المدينة', 'الأشخاص', 'الصفقات المفتوحة', 'القيمة المفتوحة', 'المسؤول'],
        none: ['لا نتائج تطابق البحث.', 'امسح البحث'],
        email: 'راسل',
        call: 'اتصل',
        task: 'أضف مهمة متابعة',
        deals: 'الصفقات',
        noDeals: 'لا صفقات بعد.',
        members: 'الأشخاص',
        website: 'الموقع',
        industry: 'القطاع',
        size: 'عدد الموظفين',
        openValue: 'القيمة المفتوحة',
        phone: 'الجوال',
        mail: 'البريد',
        owner: 'المسؤول',
        last: 'آخر تواصل',
        at: '{title} في {company}',
        newDeal: 'صفقة جديدة لهذه الشركة'
      },
      todo: {
        title: 'مهامك',
        lead: 'اليوم، {d}',
        tabs: ['اليوم', 'القادمة', 'المنجزة'],
        progress: 'أنجزت {a} من {b} اليوم',
        addPh: 'أضف مهمة لليوم…',
        add: 'أضف',
        addLabel: 'مهمة جديدة لليوم',
        addErr: 'اكتب المهمة أولًا.',
        mark: 'علّم «{t}» كمنجزة',
        empty: ['لا مهام هنا.', 'أحسنت، لا شيء ينتظرك.'],
        kinds: { call: 'مكالمة', email: 'رسالة', meeting: 'اجتماع', next: 'متابعة' }
      },
      alerts: [
        ['نقل فيصل صفقة «شركة نخيل للتقنية» إلى التفاوض', 'قبل ساعة'],
        ['عميل محتمل جديد من الموقع: متاجر واحة', 'قبل ثلاث ساعات'],
        ['العرض التوضيحي لشركة أفق للتعليم بعد ساعتين', 'اليوم'],
        ['ربحت ريم صفقة «مدار للاتصالات»', 'أمس']
      ],
      account: ['ملفك الشخصي', 'اختصارات لوحة المفاتيح', 'مركز المساعدة', 'تسجيل الخروج'],
      shortcuts: [
        'اختصارات لوحة المفاتيح',
        [
          ['Ctrl K', 'البحث في كل شيء'],
          ['/', 'البحث أيضًا'],
          ['↑ ↓', 'التنقل بين النتائج وعناصر القائمة'],
          ['Enter', 'فتح المحدَّد'],
          ['Esc', 'إغلاق النافذة أو القائمة']
        ]
      ],
      out: ['سُجّل خروجك', 'نراك قريبًا. ادخل متى شئت لمتابعة صفقاتك.', 'سجّل الدخول مرة أخرى'],
      toasts: {
        moved: 'نُقلت «{name}» إلى {stage}',
        won: 'مبروك! رُبحت صفقة «{name}»',
        lost: 'سُجّلت «{name}» صفقةً خاسرة',
        reopened: 'أُعيد فتح «{name}»',
        added: 'أُضيفت صفقة «{name}»',
        note: 'أُضيفت الملاحظة',
        next: 'حُفظت الخطوة التالية',
        called: 'سُجّلت مكالمة مع {person}',
        emailed: 'فُتحت رسالة جديدة إلى {person}',
        task: 'أحسنت! أُنجزت المهمة',
        taskAdded: 'أُضيفت المهمة إلى اليوم',
        exported: 'صُدّر التقرير، وتجده في التنزيلات',
        profile: 'فُتح ملفك الشخصي',
        help: 'فُتح مركز المساعدة',
        welcome: 'مرحبًا بعودتك'
      }
    },
    en: {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      app: 'Sales',
      nav: 'Sales sections',
      pages: { overview: 'Overview', pipeline: 'Deals', contacts: 'Contacts', tasks: 'Tasks' },
      me: ['Salma Aldosari', 'Head of sales', 'S', 'salma@example.com'],
      teams: ['All teams', 'Riyadh team', 'Jeddah team', 'Dammam team'],
      stages: {
        new: 'New',
        qualified: 'Qualified',
        proposal: 'Proposal',
        negotiation: 'Negotiation',
        won: 'Won',
        lost: 'Lost'
      },
      reps: [
        ['Reem Alshehri', 'R'],
        ['Faisal Alqahtani', 'F'],
        ['Nouf Alotaibi', 'N'],
        ['Omar Alzahrani', 'O'],
        ['Lina Alharbi', 'L'],
        ['Majed Alsubaie', 'M']
      ],
      companies: [
        ['Nakheel Tech', 'N', 'Technology', 'Riyadh'],
        ['Alrowad Logistics', 'A', 'Transport and logistics', 'Jeddah'],
        ['Alsalama Hospital', 'A', 'Healthcare', 'Riyadh'],
        ['Ofuq Education', 'O', 'Education', 'Dammam'],
        ['Aljazeera Packaging', 'A', 'Manufacturing', 'Jeddah'],
        ['Bawabah Realty', 'B', 'Real estate', 'Riyadh'],
        ['Sanabel Restaurants', 'S', 'Food and restaurants', 'Jeddah'],
        ['Madar Telecom', 'M', 'Telecom', 'Riyadh'],
        ['Alshifa Pharmacies', 'A', 'Pharmacies', 'Dammam'],
        ['Rimal Contracting', 'R', 'Construction', 'Dammam'],
        ['Waha Stores', 'W', 'Retail', 'Jeddah'],
        ['Sahab Software', 'S', 'Technology', 'Riyadh']
      ],
      people: [
        ['Khalid Almalki', 'K', 'IT director'],
        ['Haya Alanazi', 'H', 'Head of purchasing'],
        ['Saad Alghamdi', 'S', 'Operations manager'],
        ['Munira Alqarni', 'M', 'Finance director'],
        ['Tariq Albalawi', 'T', 'Chief executive'],
        ['Arwa Alshammari', 'A', 'Head of digital transformation'],
        ['Yazeed Alharthi', 'Y', 'Plant manager'],
        ['Abeer Almutairi', 'A', 'Marketing manager'],
        ['Bandar Aljuhani', 'B', 'Owner'],
        ['Rana Alkhalidi', 'R', 'Head of purchasing'],
        ['Hassan Alomari', 'H', 'Branch manager'],
        ['Jawaher Alsahli', 'J', 'Project manager'],
        ['Mishari Alrashidi', 'M', 'E-commerce manager'],
        ['Dana Alfaifi', 'D', 'Product manager']
      ],
      offers: [
        'Business plan, yearly',
        'Fifty-seat license',
        'Contract renewal',
        'Expansion to three branches',
        'Integration service',
        'Team training',
        'Enterprise license'
      ],
      nexts: [
        'Send the revised proposal',
        'Call to confirm the budget',
        'Product demo',
        'Follow up on the contract signature',
        'First discovery call',
        'Send the price quote',
        'Meeting with the purchasing team'
      ],
      acts: [
        'Intro email sent to {name}',
        'Discovery call with {name}, half an hour',
        'Product demo with {name} and the team',
        'Price quote sent to {name}',
        'Call with {name} about the price and payment terms',
        'Contract signing meeting with {name}'
      ],
      logged: {
        call: 'Call logged with {name}',
        email: 'Email sent to {name}',
        stage: 'Deal moved to {stage}',
        won: 'Deal won',
        lost: 'Deal lost: {reason}',
        next: 'Next step: {text}',
        reopen: 'Deal reopened'
      },
      tasks: [
        'Call {person} to confirm the budget',
        'Send the revised proposal to {company}',
        'Give the product demo to {company}',
        'Follow up with {person} on the signature',
        'Send the price quote to {company}',
        'Meet the purchasing team at {company}',
        'First discovery call with {person}',
        'Kick-off meeting with {company}',
        'Send a case study to {person}',
        'Follow up with {person}'
      ],
      reasons: ['Price', 'Went with a competitor', 'No budget this year', 'No decision made', 'Not the right time'],
      sources: ['Website', 'Referrals', 'LinkedIn', 'Events and exhibitions', 'Partners', 'Cold outreach'],
      funnel: ['Leads', 'Qualified', 'Proposal', 'Negotiation', 'Won'],
      plural: {
        deals: ['No deals', '1 deal', '2 deals', '{n} deals', '{n} deals'],
        days: ['No days', '1 day', '2 days', '{n} days', '{n} days'],
        ago: ['Today', 'Yesterday', '2 days ago', '{n} days ago', '{n} days ago'],
        points: ['No change', '1 pt', '2 pts', '{n} pts', '{n} pts']
      },
      ui: {
        search: 'Search deals, people and companies',
        searchShort: 'Search everything',
        keys: 'Ctrl K',
        results: ['Deals', 'People', 'Companies'],
        noResults: 'No results for “{q}”',
        menu: 'Menu',
        dueToday: 'due today',
        dueAria: 'Tasks due today: {n}',
        alerts: 'Notifications',
        markRead: 'Mark all as read',
        account: 'Your account',
        close: 'Close',
        cancel: 'Cancel',
        save: 'Save',
        edit: 'Edit',
        undo: 'Undo',
        export: 'Export the report',
        exporting: 'Exporting…',
        required: 'This field is required.',
        badValue: 'Type an amount above zero.',
        badDate: 'Pick a date.',
        loading: 'Loading…',
        you: 'You',
        justNow: 'Just now',
        today: 'Today',
        tomorrow: 'Tomorrow',
        overdue: 'Overdue',
        vsLast: 'vs last quarter'
      },
      overview: {
        title: 'Sales performance',
        lead: 'Q4 {y} · {d} left in the quarter',
        teamsLabel: 'Team',
        kpis: ['Pipeline value', 'Won this quarter', 'Win rate', 'Average deal', 'Sales cycle'],
        subs: [
          'Weighted by likelihood: {v}',
          '{deals}',
          'of the deals closed this quarter',
          'per won deal',
          'from first contact to close'
        ],
        gauge: [
          'Quarterly quota',
          'of quota',
          'Won',
          'Quota',
          'Expected by today',
          'Needed each week',
          'The team beat its quota, well done!'
        ],
        revenue: ['Revenue by month', 'Revenue', 'Monthly target', 'Target', 'of target'],
        sources: ['Where leads come from', 'This quarter: {n}'],
        funnel: ['Conversion by stage', 'Lead to won deal: {p}', '{p} moved on'],
        leaders: ['Team leaderboard', 'By won against quota', 'See the deals of {name}', '{p} of quota']
      },
      pipeline: {
        title: 'Deal pipeline',
        lead: 'Open: {deals} · worth {v} · weighted {w}',
        views: ['Board', 'List'],
        viewsLabel: 'View',
        search: 'Search the deals',
        owner: 'Owner',
        owners: 'All owners',
        value: 'Value',
        bands: ['Any value', 'Under {a}', '{a} to {b}', 'Over {b}'],
        clear: 'Clear the filters',
        add: 'New deal',
        addTo: 'Add a deal to {stage}',
        board: 'Deal board',
        hint: 'Drag a card to another stage, or move it with its arrow key.',
        dropHere: 'Drag a deal here',
        none: 'No deals match the filters.',
        moveTo: 'Move {name} to another stage',
        moveHead: 'Move to',
        openDeal: 'Open the deal',
        likely: '{p} likely',
        closes: 'Closes {d}',
        head: ['Deal', 'Stage', 'Value', 'Owner', 'Expected close', 'Next step'],
        sortBy: 'Sort by {name}',
        total: 'Total: {deals}'
      },
      deal: {
        value: 'Value',
        stage: 'Stage',
        owner: 'Owner',
        close: 'Expected close',
        likely: 'Likely to close',
        steps: 'Deal stages',
        toStage: 'Move to {stage}',
        next: 'Next step',
        noNext: 'No next step yet.',
        setNext: 'Set the next step',
        nextText: 'What is the step?',
        nextDue: 'When',
        people: 'Contacts',
        noPeople: 'No contacts at this company yet.',
        call: 'Call {name}',
        email: 'Email {name}',
        note: 'Note',
        notePh: 'What happened? What was agreed?',
        noteAdd: 'Add the note',
        noteEmpty: 'Write the note first.',
        activity: 'Activity',
        filters: ['All', 'Calls', 'Emails', 'Meetings', 'Notes'],
        filtersLabel: 'Kind of activity',
        noActs: 'No activity of this kind yet.',
        won: 'Mark as won',
        lost: 'Mark as lost',
        reopen: 'Reopen the deal',
        wonOn: 'Won on {d}',
        lostWhy: 'Lost · reason: {r}',
        by: '{name} · {when}'
      },
      lost: {
        title: 'Why was the deal lost?',
        lead: 'The {name} deal. The reason shows you what keeps coming back in lost deals.',
        reason: 'Reason',
        choose: 'Choose a reason',
        err: 'Choose why the deal was lost.',
        details: 'Details (optional)',
        go: 'Mark as lost'
      },
      newDeal: {
        title: 'New deal',
        company: 'Company',
        companyPh: 'Like: Nakheel Tech',
        name: 'Deal name',
        namePh: 'Like: yearly plan for the team',
        value: 'Value (SAR)',
        stage: 'Stage',
        owner: 'Owner',
        close: 'Expected close (optional)',
        add: 'Add the deal'
      },
      contacts: {
        title: 'Contacts',
        lead: 'The people and companies you sell to.',
        tabs: ['People', 'Companies'],
        search: 'Search by name or company',
        people: ['Name', 'Company', 'Email', 'Mobile', 'Owner', 'Last contact'],
        firms: ['Company', 'City', 'People', 'Open deals', 'Open value', 'Owner'],
        none: ['No results match the search.', 'Clear the search'],
        email: 'Email',
        call: 'Call',
        task: 'Add a follow-up task',
        deals: 'Deals',
        noDeals: 'No deals yet.',
        members: 'People',
        website: 'Website',
        industry: 'Industry',
        size: 'Employees',
        openValue: 'Open value',
        phone: 'Mobile',
        mail: 'Email',
        owner: 'Owner',
        last: 'Last contact',
        at: '{title} at {company}',
        newDeal: 'New deal for this company'
      },
      todo: {
        title: 'Your tasks',
        lead: 'Today, {d}',
        tabs: ['Today', 'Upcoming', 'Done'],
        progress: '{a} of {b} done today',
        addPh: 'Add a task for today…',
        add: 'Add',
        addLabel: 'New task for today',
        addErr: 'Write the task first.',
        mark: 'Mark “{t}” as done',
        empty: ['No tasks here.', 'Well done, nothing is waiting for you.'],
        kinds: { call: 'Call', email: 'Email', meeting: 'Meeting', next: 'Follow-up' }
      },
      alerts: [
        ['Faisal moved the Nakheel Tech deal to negotiation', 'An hour ago'],
        ['New lead from the website: Waha Stores', 'Three hours ago'],
        ['Product demo for Ofuq Education in two hours', 'Today'],
        ['Reem won the Madar Telecom deal', 'Yesterday']
      ],
      account: ['Your profile', 'Keyboard shortcuts', 'Help center', 'Sign out'],
      shortcuts: [
        'Keyboard shortcuts',
        [
          ['Ctrl K', 'Search everything'],
          ['/', 'Search, too'],
          ['↑ ↓', 'Move through results and menu items'],
          ['Enter', 'Open what is selected'],
          ['Esc', 'Close the window or the menu']
        ]
      ],
      out: ['You are signed out', 'See you soon. Sign in any time to pick up your deals.', 'Sign in again'],
      toasts: {
        moved: '{name} moved to {stage}',
        won: 'Congratulations! The {name} deal is won',
        lost: '{name} marked as a lost deal',
        reopened: '{name} reopened',
        added: 'The {name} deal was added',
        note: 'The note was added',
        next: 'The next step was saved',
        called: 'Call logged with {person}',
        emailed: 'A new email to {person} is open',
        task: 'Well done! The task is done',
        taskAdded: 'The task was added to today',
        exported: 'The report is ready in your downloads',
        profile: 'Your profile is open',
        help: 'The help center is open',
        welcome: 'Welcome back'
      }
    }
  };

  var TONES = ['primary', 'secondary', 'success', 'warning', 'info', 'danger'];

  var CSS = [
    // Plain keys and fields take the scene's look; the recipe button keeps its own (low specificity on purpose).
    ':where(.sl-app, .sc-layer, .sl-out) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.sl-app, .sc-layer, .sl-out) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.sl-app, .sc-layer, .sl-out) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.sl-app { position: relative; display: grid; grid-template-columns: 4.75rem minmax(0, 1fr); min-block-size: max(34rem, var(--sc-view)); background: color-mix(in srgb, var(--color-surface) 65%, var(--color-background)); }',
    // The rail.
    '.sl-rail { position: sticky; inset-block-start: 0; z-index: 12; align-self: start; display: flex; flex-direction: column; align-items: center; gap: var(--space-1); block-size: var(--sc-view); min-block-size: 18rem; padding-block: var(--space-3); padding-inline: var(--space-1); background: var(--color-background); border-inline-end: 1px solid var(--color-border); overflow-y: auto; }',
    '.sl-mark { display: flex; align-items: end; justify-content: center; gap: 3px; flex: none; inline-size: 2.4rem; block-size: 2.4rem; padding-block-end: 0.6rem; border-radius: var(--radius-md); background: linear-gradient(150deg, var(--color-primary), var(--color-secondary)); box-shadow: var(--shadow-sm); }',
    '.sl-mark > span { inline-size: 4px; border-radius: 2px; background: var(--color-on-primary); }',
    '.sl-mark > span:nth-child(1) { block-size: 0.5rem; opacity: 0.75; }',
    '.sl-mark > span:nth-child(2) { block-size: 0.85rem; opacity: 0.9; }',
    '.sl-mark > span:nth-child(3) { block-size: 1.2rem; }',
    '.sl-rail-add { display: grid; place-items: center; flex: none; inline-size: 2.4rem; block-size: 2.4rem; margin-block: var(--space-2); border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px dashed color-mix(in srgb, var(--color-primary) 55%, var(--color-background)); transition: transform 0.15s ease-out, background-color 0.15s; }',
    '.sl-rail-add:hover { transform: scale(1.06); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-background)); }',
    '.sl-rail-item { position: relative; display: grid; justify-items: center; gap: 3px; inline-size: 100%; padding-block: var(--space-2); padding-inline: 2px; border-radius: var(--radius-md); color: var(--color-muted-text); font-size: calc(var(--sc-small) * 0.9); line-height: 1.25; text-align: center; overflow-wrap: anywhere; transition: color 0.15s, background-color 0.15s; }',
    '.sl-rail-item:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sl-rail-item[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 11%, transparent); font-weight: 700; }',
    '.sl-rail-item[aria-current="page"]::before { content: ""; position: absolute; inset-block: 22%; inset-inline-start: calc(-1 * var(--space-1)); inline-size: 3px; border-radius: var(--radius-full); background: var(--color-primary); }',
    '.sl-rail-item[data-page="pipeline"] > .hw-icon, .sl-drawer-item[data-page="pipeline"] > .hw-icon { transform: rotate(90deg); }',
    '.sl-badge { position: absolute; inset-block-start: 2px; inset-inline-end: 8%; min-inline-size: 1.2rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-background); background: var(--color-danger); border: 2px solid var(--color-background); font-size: 0.68rem; font-weight: 700; line-height: 1.35; text-align: center; font-variant-numeric: tabular-nums; }',
    // The light top navigation.
    '.sl-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; min-inline-size: 0; }',
    '.sl-top { position: sticky; inset-block-start: 0; z-index: 11; display: flex; align-items: center; gap: var(--space-2) var(--space-3); min-block-size: 3.4rem; padding-block: var(--space-2); padding-inline: var(--space-5); background: var(--color-background); border-block-end: 1px solid var(--color-border); }',
    '.sl-menu-key { display: none; }',
    '.sl-brandname { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); flex: 0 1 auto; min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.sl-brandname small { color: var(--color-muted-text); font-family: var(--font-body); font-weight: 400; font-size: var(--sc-small); }',
    '.sl-search { position: relative; flex: 1 1 13rem; min-inline-size: 0; max-inline-size: 28rem; margin-inline-start: var(--space-3); }',
    '.sl-search-box { display: flex; align-items: center; gap: var(--space-2); padding-block: 0.3rem; padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: border-color 0.15s, box-shadow 0.15s, background-color 0.15s; }',
    '.sl-search-box:focus-within { border-color: var(--color-primary); background: var(--color-background); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sl-search-box input, .sl-find input { flex: 1; min-inline-size: 0; padding-block: 2px; background: none; border: 0; outline: none; color: var(--color-on-surface); }',
    '.sl-search-box input:focus-visible, .sl-find input:focus-visible { outline: none; }',
    '.sl-search-box input, .sl-find input { text-overflow: ellipsis; }',
    '.sl-search-box input::placeholder, .sl-find input::placeholder { color: var(--color-muted-text); }',
    '.sl-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-size: 0.72rem; white-space: nowrap; }',
    '.sl-results { position: absolute; z-index: 20; inset-block-start: calc(100% + 6px); inset-inline-start: 0; display: grid; gap: var(--space-1); inline-size: max(100%, min(26rem, 60cqi)); max-block-size: min(26rem, calc(var(--sc-view) - 4.5rem)); overflow-y: auto; overscroll-behavior: contain; padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sl-group-label { display: block; padding: var(--space-1) var(--space-2) 0; color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.sl-option { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); }',
    '.sl-option:hover, .sl-option[aria-selected="true"] { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sl-option > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; }',
    '.sl-option small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sl-option b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.sl-empty-line { margin: 0; padding: var(--space-3); color: var(--color-muted-text); text-align: center; }',
    '.sl-tools { display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.sl-tool-wrap { position: relative; }',
    '.sl-tool { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-inline-size: 2.3rem; block-size: 2.3rem; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-muted-text); white-space: nowrap; transition: background-color 0.15s, color 0.15s; }',
    '.sl-tool:hover, .sl-tool[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.sl-due { padding-inline: var(--space-3); color: color-mix(in srgb, var(--color-warning) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-warning) 35%, var(--color-background)); font-size: var(--sc-small); }',
    '.sl-due:hover { color: color-mix(in srgb, var(--color-warning) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-background)); }',
    '.sl-due b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sl-due[data-clear="true"], .sl-due[data-clear="true"]:hover { color: color-mix(in srgb, var(--color-success) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 10%, var(--color-background)); border-color: color-mix(in srgb, var(--color-success) 35%, var(--color-background)); }',
    '.sl-tool .sl-badge { inset-block-start: -3px; inset-inline-end: -3px; }',
    '.sl-me { padding-inline: 0; }',
    // Popovers under the header keys.
    '.sl-pop { position: absolute; z-index: 20; inset-block-start: calc(100% + 6px); inset-inline-end: 0; display: grid; gap: 2px; inline-size: min(21rem, 88cqi); max-block-size: calc(var(--sc-view) - 4.5rem); overflow-y: auto; overscroll-behavior: contain; padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sl-results.sl-in, .sl-pop.sl-in, .sl-menu.sl-in { animation: sl-drop 0.16s ease-out; }',
    '@keyframes sl-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '.sl-pop-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.sl-pop-head button { color: var(--color-accent-text); font-weight: 700; }',
    '.sl-pop-item { display: flex; align-items: start; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); }',
    '.sl-pop-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sl-pop-item > span:last-child { display: grid; min-inline-size: 0; }',
    '.sl-pop-item small { color: var(--color-muted-text); }',
    '.sl-unread { flex: none; inline-size: 0.55rem; block-size: 0.55rem; margin-block-start: 0.45em; border-radius: 50%; background: var(--color-primary); }',
    '.sl-pop-item[data-read="true"] .sl-unread { background: transparent; }',
    '.sl-pop hr, .sl-menu hr { inline-size: 100%; margin-block: 2px; border: 0; border-block-start: 1px solid var(--color-border); }',
    '.sl-pop-who { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); }',
    '.sl-pop-who > span:last-child { display: grid; min-inline-size: 0; }',
    '.sl-pop-who small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sl-pop-item[data-tone="danger"] { color: var(--color-danger); font-weight: 700; }',
    '.sl-pop-item[data-tone="danger"] .hw-icon { transform: rotate(180deg); }',
    // The page's head: title, actions, tabs.
    '.sl-head { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding-block-start: var(--space-4); padding-inline: var(--space-5); background: var(--color-background); border-block-end: 1px solid var(--color-border); }',
    '.sl-head[data-tabs="false"] { padding-block-end: var(--space-4); }',
    '.sl-head-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.sl-head-title { display: grid; gap: 2px; min-inline-size: 0; }',
    '.sl-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; overflow-wrap: anywhere; }',
    '.sl-head p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.sl-head-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sl-tabs { display: flex; flex-wrap: wrap; gap: 0 var(--space-5); margin-block-end: -1px; }',
    '.sl-tabs > button { display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2) calc(var(--space-2) + 2px); border-block-end: 2px solid transparent; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 600; transition: color 0.15s, border-color 0.15s; }',
    '.sl-tabs > button:hover { color: var(--color-on-surface); }',
    '.sl-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.sl-tabs > button > small { min-inline-size: 1.5em; padding-inline: var(--space-1); border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border); font-variant-numeric: tabular-nums; text-align: center; }',
    '.sl-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); line-height: 1.3; transition: background-color 0.15s; }',
    '.sl-alt:hover { background: var(--color-surface); }',
    '.sl-alt[data-tone="danger"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 50%, var(--color-background)); }',
    '.sl-alt[data-tone="success"] { color: var(--color-background); background: var(--color-success); border-color: var(--color-success); }',
    '.sl-alt[data-tone="success"]:hover { background: color-mix(in srgb, var(--color-success) 88%, var(--color-on-surface)); }',
    '.sl-alt[aria-busy="true"] { opacity: 0.7; cursor: progress; }',
    '.sl-link { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    // The main column.
    '.sl-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-5); min-inline-size: 0; }',
    '.sl-main[data-fx] > * { animation: sl-rise 0.42s cubic-bezier(0.2, 0.7, 0.2, 1) both; }',
    '.sl-main[data-fx] > :nth-child(2) { animation-delay: 0.06s; }',
    '.sl-main[data-fx] > :nth-child(3) { animation-delay: 0.12s; }',
    '.sl-main[data-fx] > :nth-child(4) { animation-delay: 0.18s; }',
    '.sl-main[data-fx] > :nth-child(n + 5) { animation-delay: 0.24s; }',
    '@keyframes sl-rise { from { opacity: 0; transform: translateY(12px); } }',
    '.sl-panel { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); min-inline-size: 0; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }',
    '.sl-panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-3); }',
    '.sl-panel-head h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; }',
    '.sl-muted { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-grid2 { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    // The numbers.
    // The five numbers are the identity's number cards (ctx.kpi); an amount's unit stands smaller beside it.
    '.hw-kpi-value .hw-money > :not(.hw-money-n) { color: var(--color-muted-text); font-family: var(--font-body); font-size: var(--sc-small); font-weight: 600; }',
    // What a number is made of: a line of its own under the change.
    '.sl-kpi-sub { flex: 1 1 100%; min-inline-size: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 400; overflow-wrap: anywhere; }',
    '.hw-kpi-delta { flex-wrap: wrap; }',
    '.hw-kpi-delta small { margin-inline-start: var(--space-1); color: var(--color-muted-text); font-weight: 400; white-space: nowrap; }',
    '.sl-skel { display: block; min-block-size: 1em; border-radius: var(--radius-sm); background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 30%, color-mix(in srgb, var(--color-on-surface) 13%, transparent) 50%, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 70%); background-size: 300% 100%; animation: sl-shimmer 1.2s linear infinite; }',
    '.hw-kpi-value > .sl-skel { inline-size: 70%; block-size: 1.1em; margin-block: 0.05em; }',
    '@keyframes sl-shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }',
    // The quota arc.
    '.sl-gauge { position: relative; display: grid; justify-items: center; padding-block-start: var(--space-1); }',
    '.sl-gauge svg { inline-size: min(16rem, 100%); block-size: auto; overflow: visible; }',
    '.scene[dir="rtl"] .sl-gauge svg { transform: scaleX(-1); }',
    '.sl-arc-track { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 9%, transparent); stroke-width: 16; stroke-linecap: round; }',
    '.sl-arc { fill: none; stroke: var(--color-chart-1); stroke-width: 16; stroke-linecap: round; transition: stroke-dasharray 0.6s ease-out; }',
    '.sl-arc[data-tone="success"] { stroke: var(--color-success); }',
    '.sl-pace { stroke: var(--color-on-surface); stroke-width: 3; stroke-linecap: round; }',
    '.sl-main[data-fx] .sl-arc { animation: sl-arc 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.15s both; }',
    '@keyframes sl-arc { from { stroke-dasharray: 0 100; } }',
    '.sl-gauge-mid { position: absolute; inset-block-end: 0; inset-inline: 0; display: grid; justify-items: center; line-height: 1.15; text-align: center; }',
    '.sl-gauge-mid strong { font-family: var(--font-numerals); font-size: var(--sc-h1); font-variant-numeric: tabular-nums; }',
    '.sl-gauge-mid small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); margin: 0; }',
    '.sl-facts > div { display: grid; gap: 2px; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sl-side .sl-facts { grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); }',
    '.sl-facts dt { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-facts dd { margin: 0; font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.sl-cheer { margin: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: color-mix(in srgb, var(--color-success) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; text-align: center; }',
    // Revenue by month.
    '.sl-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-legend > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sl-key { flex: none; inline-size: 0.75em; block-size: 0.75em; border-radius: 3px; background: var(--color-chart-1); }',
    '.sl-key[data-line="true"] { inline-size: 1.1em; block-size: 0; border-block-start: 2px dashed var(--color-warning); border-radius: 0; background: none; }',
    '.sl-rev { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-1) var(--space-2); padding-block-start: var(--space-4); }',
    '.sl-axis { display: grid; align-content: space-between; block-size: 11rem; color: var(--color-muted-text); font-size: 0.72rem; line-height: 1; text-align: end; font-variant-numeric: tabular-nums; }',
    '.sl-plot { position: relative; display: flex; align-items: end; gap: var(--space-2); block-size: 11rem; padding-inline: var(--space-1); border-block-end: 1px solid var(--color-control-border); background: repeating-linear-gradient(to top, var(--chart-grid) 0 1px, transparent 1px 50%); }',
    // A full grid draws a line through every month too (behind its bar).
    '.sl-mcol { position: relative; flex: 1; display: flex; align-items: end; justify-content: center; block-size: 100%; min-inline-size: 0; border-radius: var(--radius-sm) var(--radius-sm) 0 0; background: linear-gradient(var(--chart-grid-x), var(--chart-grid-x)) 50% 0 / 1px 100% no-repeat; transition: background-color 0.15s; }',
    '.sl-mcol:hover { background-color: color-mix(in srgb, var(--color-primary) 7%, transparent); }',
    // A month under the target is the series color softened; one that reached it, the full color.
    '.sl-bar { position: relative; inline-size: min(2.2rem, 64%); border-radius: var(--chart-end) var(--chart-end) 0 0; background: color-mix(in srgb, var(--color-chart-1) 40%, var(--color-background)); transform-origin: 50% 100%; transition: block-size 0.35s ease-out, background-color 0.2s; }',
    '.sl-bar[data-hit="true"] { background: var(--color-chart-1); }',
    // Direct labels (the chart style): the month's amount over its bar.
    '.sl-val { position: absolute; inset-block-end: calc(100% + 2px); inset-inline-start: 50%; transform: translateX(-50%); color: var(--color-on-surface); font-size: 0.7rem; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; pointer-events: none; }',
    '.scene[dir="rtl"] .sl-val { transform: translateX(50%); }',
    '.scene[data-chart-labels="direct"] .sl-axis, .scene[data-chart-labels="direct"] .sl-target > span { visibility: hidden; }',
    '.sl-main[data-fx] .sl-bar { animation: sl-grow 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both; }',
    '.sl-main[data-fx] .sl-mcol:nth-child(2) .sl-bar { animation-delay: 0.05s; }',
    '.sl-main[data-fx] .sl-mcol:nth-child(3) .sl-bar { animation-delay: 0.1s; }',
    '.sl-main[data-fx] .sl-mcol:nth-child(4) .sl-bar { animation-delay: 0.15s; }',
    '.sl-main[data-fx] .sl-mcol:nth-child(5) .sl-bar { animation-delay: 0.2s; }',
    '.sl-main[data-fx] .sl-mcol:nth-child(6) .sl-bar { animation-delay: 0.25s; }',
    '@keyframes sl-grow { from { transform: scaleY(0); } }',
    '.sl-target { position: absolute; z-index: 1; inset-inline: 0; block-size: 0; border-block-start: 2px dashed var(--color-warning); pointer-events: none; }',
    '.sl-target > span { position: absolute; inset-inline-start: var(--space-1); inset-block-end: 3px; padding-inline: var(--space-1); border-radius: var(--radius-sm); color: color-mix(in srgb, var(--color-warning) 82%, var(--color-on-surface)); background: var(--color-background); font-size: 0.72rem; font-weight: 700; white-space: nowrap; }',
    '.sl-tip { display: none; position: absolute; z-index: 3; inset-block-end: calc(100% + 4px); inset-inline-start: 50%; transform: translateX(-50%); padding-block: 2px; padding-inline: var(--space-2); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-sm); font-size: var(--sc-small); white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; }',
    '.scene[dir="rtl"] .sl-tip { transform: translateX(50%); }',
    '.sl-mcol:hover .sl-tip, .sl-mcol:focus-visible .sl-tip { display: block; }',
    '.sl-months { grid-column: 2; display: flex; gap: var(--space-2); padding-inline: var(--space-1); color: var(--color-muted-text); font-size: 0.72rem; }',
    '.sl-months > span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }',
    // Lead sources, the funnel, the leaderboard.
    '.sl-sources { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sl-sources > li { display: grid; gap: var(--space-1); }',
    '.sl-line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-2); }',
    '.sl-line b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sl-line small { color: var(--color-muted-text); font-weight: 400; }',
    '.sl-hbar { display: block; block-size: 0.55rem; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sl-hbar > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-chart-1); transform-origin: 0 50%; transition: inline-size 0.4s ease-out; }',
    '.scene[dir="rtl"] .sl-hbar > span { transform-origin: 100% 50%; }',
    '.sl-hbar > span[data-tone="1"] { background: var(--color-chart-2); }',
    '.sl-hbar > span[data-tone="2"] { background: var(--color-chart-3); }',
    '.sl-hbar > span[data-tone="3"] { background: var(--color-chart-4); }',
    '.sl-hbar > span[data-tone="4"] { background: var(--color-chart-5); }',
    '.sl-hbar > span[data-tone="5"] { background: color-mix(in srgb, var(--color-on-surface) 45%, var(--color-background)); }',
    '.sl-hbar[data-done="true"] > span { background: var(--color-success); }',
    '.sl-main[data-fx] .sl-hbar > span { animation: sl-growx 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) 0.2s both; }',
    '@keyframes sl-growx { from { transform: scaleX(0); } }',
    '.sl-funnel { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sl-funnel > li { display: grid; grid-template-columns: minmax(4.5rem, 7.5rem) minmax(0, 1fr) minmax(3.5rem, auto); align-items: center; gap: var(--space-3); }',
    '.sl-funnel > li > span:first-child { overflow-wrap: anywhere; }',
    '.sl-ftrack { display: flex; justify-content: center; min-inline-size: 0; }',
    '.sl-fbar { display: grid; place-items: center; block-size: 2rem; min-inline-size: 2.4rem; border-radius: var(--radius-sm); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-primary) 22%, var(--color-background)); font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; transition: inline-size 0.4s ease-out; }',
    '.sl-fbar[data-step="1"] { background: color-mix(in srgb, var(--color-primary) 38%, var(--color-background)); }',
    '.sl-fbar[data-step="2"] { color: var(--color-on-primary); background: color-mix(in srgb, var(--color-primary) 80%, var(--color-on-surface)); }',
    '.sl-fbar[data-step="3"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sl-fbar[data-step="4"] { color: var(--color-background); background: var(--color-success); }',
    '.sl-main[data-fx] .sl-fbar { animation: sl-growc 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) 0.1s both; }',
    '@keyframes sl-growc { from { opacity: 0; transform: scaleX(0.3); } }',
    '.sl-conv { display: grid; justify-items: end; color: var(--color-muted-text); font-size: 0.74rem; text-align: end; }',
    '.sl-leaders { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sl-leaders > li { display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sl-leaders > li:last-child { border-block-end: 0; padding-block-end: 0; }',
    '.sl-rank { display: grid; place-items: center; inline-size: 1.7rem; block-size: 1.7rem; border-radius: var(--radius-full); color: var(--color-muted-text); background: var(--color-surface); font-family: var(--font-numerals); font-weight: 700; }',
    '.sl-leaders > li:first-child .sl-rank { color: color-mix(in srgb, var(--color-warning) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-background)); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-warning) 35%, transparent); }',
    '.sl-leader { display: grid; gap: 5px; min-inline-size: 0; }',
    '.sl-leader-name { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); }',
    '.sl-leader-name button { font-weight: 700; text-align: start; overflow-wrap: anywhere; }',
    '.sl-leader-name button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sl-leader-name small { color: var(--color-muted-text); }',
    '.sl-leader-nums { display: grid; justify-items: end; text-align: end; }',
    '.sl-leader-nums strong { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sl-leader-nums small { color: var(--color-muted-text); }',
    // The pipeline: toolbar, board, cards, the move menu, the drag ghost.
    '.sl-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sl-find { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 13rem; max-inline-size: 22rem; min-inline-size: 0; padding-block: 0.3rem; padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sl-find:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sl-select { max-inline-size: 100%; min-inline-size: 0; padding-block: 0.4rem; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sl-hint { margin: 0; margin-inline-start: auto; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-board { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(13rem, 1fr); gap: var(--space-3); overflow-x: auto; overscroll-behavior-x: contain; padding-block-end: var(--space-2); scroll-snap-type: x proximity; scrollbar-width: thin; }',
    '.sl-col { display: grid; grid-template-rows: auto 1fr; min-inline-size: 0; min-block-size: 23rem; background: color-mix(in srgb, var(--color-surface) 80%, var(--color-background)); border: 1px solid var(--color-border); border-block-start-width: 3px; border-radius: var(--radius-lg); scroll-snap-align: start; transition: background-color 0.15s, border-color 0.15s, box-shadow 0.15s; }',
    '.sl-col[data-tone="info"] { border-block-start-color: var(--color-info); }',
    '.sl-col[data-tone="secondary"] { border-block-start-color: var(--color-secondary); }',
    '.sl-col[data-tone="warning"] { border-block-start-color: var(--color-warning); }',
    '.sl-col[data-tone="primary"] { border-block-start-color: var(--color-primary); }',
    '.sl-col[data-tone="success"] { border-block-start-color: var(--color-success); }',
    '.sl-col[data-tone="danger"] { border-block-start-color: var(--color-danger); }',
    '.sl-col.sl-over { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 16%, transparent); }',
    '.sl-col-head { display: grid; gap: 2px; padding: var(--space-3); }',
    '.sl-col-row { display: flex; align-items: center; gap: var(--space-2); }',
    '.sl-col-row h3 { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; margin: 0; font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.sl-dot { flex: none; inline-size: 0.6rem; block-size: 0.6rem; border-radius: 50%; background: var(--color-primary); }',
    '.sl-dot[data-tone="info"] { background: var(--color-info); }',
    '.sl-dot[data-tone="secondary"] { background: var(--color-secondary); }',
    '.sl-dot[data-tone="warning"] { background: var(--color-warning); }',
    '.sl-dot[data-tone="success"] { background: var(--color-success); }',
    '.sl-dot[data-tone="danger"] { background: var(--color-danger); }',
    '.sl-count { min-inline-size: 1.5rem; padding-inline: var(--space-1); border-radius: var(--radius-full); background: var(--color-background); border: 1px solid var(--color-border); font-size: 0.72rem; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }',
    '.sl-col-add { display: grid; place-items: center; flex: none; inline-size: 1.7rem; block-size: 1.7rem; border-radius: var(--radius-md); color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.sl-col-add:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sl-col-sub { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); font-size: var(--sc-small); }',
    '.sl-col-total { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sl-col-sub small { color: var(--color-muted-text); }',
    '.sl-col-plus { color: var(--color-accent-text); font-weight: 700; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sl-col-plus:empty { display: none; }',
    '.sl-cards { display: grid; align-content: start; gap: var(--space-2); margin: 0; padding-block: 0 var(--space-2); padding-inline: var(--space-2); list-style: none; }',
    '.sl-col-empty { display: grid; place-items: center; min-block-size: 5rem; padding: var(--space-3); color: var(--color-muted-text); border: 1.5px dashed var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); text-align: center; }',
    '.sl-card { position: relative; display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); cursor: grab; user-select: none; -webkit-user-select: none; font-size: var(--sc-small); list-style: none; transition: box-shadow 0.18s ease-out, transform 0.18s ease-out, border-color 0.18s, opacity 0.18s; }',
    '.sl-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); border-color: var(--color-control-border); }',
    '.sl-drag-on .sl-card:hover { transform: none; }',
    // While dragging, the board scrolls by small steps near its sides: snapping would pull each step back.
    '.sl-drag-on .sl-board { scroll-snap-type: none; }',
    // The card whose menu is open stays above the cards after it (a lifted card is a layer of its own).
    '.sl-card[data-menu="true"] { z-index: 7; }',
    '.sl-drag-on, .sl-drag-on * { cursor: grabbing; }',
    '.sl-card.sl-dragging { opacity: 0.35; transform: none; box-shadow: none; border-style: dashed; }',
    '.sl-card.sl-landed { animation: sl-land 0.5s cubic-bezier(0.2, 0.7, 0.2, 1); }',
    '@keyframes sl-land { from { transform: scale(1.04); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 30%, transparent); } }',
    '.sl-card-top { display: flex; align-items: start; gap: var(--space-2); }',
    '.sl-card-open { flex: 1; min-inline-size: 0; font-weight: 700; line-height: 1.35; overflow-wrap: anywhere; }',
    '.sl-card-open::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }',
    '.sl-card-open:focus-visible { outline: none; }',
    '.sl-card:has(.sl-card-open:focus-visible) { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.sl-move { position: relative; z-index: 2; display: grid; place-items: center; flex: none; inline-size: 1.75rem; block-size: 1.75rem; margin-block: -3px; border-radius: var(--radius-sm); color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.sl-move:hover, .sl-move[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sl-move .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; transform: rotate(90deg); }',
    '.scene[dir="rtl"] .sl-move .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sl-card-offer { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sl-card-value { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 var(--space-2); }',
    '.sl-card-value strong { font-family: var(--font-numerals); font-size: var(--sc-body); font-variant-numeric: tabular-nums; }',
    '.sl-card-value small { color: var(--color-muted-text); }',
    '.sl-card-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); }',
    '.sl-when { margin-inline-end: auto; color: var(--color-muted-text); }',
    '.sl-menu { position: absolute; z-index: 6; inset-block-start: 2.6rem; inset-inline: var(--space-2); display: grid; gap: 1px; padding: var(--space-1); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); cursor: default; }',
    '.sl-menu[data-up="true"] { inset-block-start: auto; inset-block-end: calc(100% - 0.4rem); }',
    '.sl-menu-head { padding-block: var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.sl-menu-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: 0.35rem; padding-inline: var(--space-2); border-radius: var(--radius-sm); }',
    '.sl-menu-item:hover, .sl-menu-item:focus-visible { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sl-menu-item:focus-visible { outline-offset: -2px; }',
    '.sl-menu-item > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sl-menu-item[aria-checked="true"] { font-weight: 700; }',
    '.sl-menu-item .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; color: var(--color-accent-text); }',
    '.sl-ghost { position: fixed; z-index: 50; inset-block-start: 0; inset-inline-start: 0; pointer-events: none; will-change: transform; }',
    '.sl-ghost > .sl-card { margin: 0; transform: rotate(2.5deg) scale(1.03); box-shadow: var(--shadow-lg); border-color: var(--color-primary); cursor: grabbing; }',
    '.scene[dir="rtl"] .sl-ghost > .sl-card { transform: rotate(-2.5deg) scale(1.03); }',
    '.sl-drop-line { block-size: 3px; margin-block: -1px; border-radius: var(--radius-full); background: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 22%, transparent); list-style: none; }',
    '.sl-burst-layer { pointer-events: none; overflow: clip; }',
    '.sl-burst { position: absolute; inline-size: 0; block-size: 0; }',
    '.sl-bit { position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--color-primary); opacity: 0; }',
    '.sl-bit[data-shape="strip"] { inline-size: 4px; block-size: 10px; border-radius: 1px; }',
    '.sl-bit[data-tone="secondary"] { background: var(--color-secondary); }',
    '.sl-bit[data-tone="success"] { background: var(--color-success); }',
    '.sl-bit[data-tone="warning"] { background: var(--color-warning); }',
    '.sl-bit[data-tone="info"] { background: var(--color-info); }',
    // Chips, avatars, logos.
    '.sl-chip { display: inline-flex; align-items: center; gap: 3px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: 0.74rem; font-weight: 700; line-height: 1.6; white-space: nowrap; color: var(--color-muted-text); background: var(--color-surface); }',
    '.sl-chip .hw-icon { inline-size: 0.95em; block-size: 0.95em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sl-chip[data-tone="primary"] { color: color-mix(in srgb, var(--color-primary) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.sl-chip[data-tone="secondary"] { color: color-mix(in srgb, var(--color-secondary) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-secondary) 12%, var(--color-background)); }',
    '.sl-chip[data-tone="success"] { color: color-mix(in srgb, var(--color-success) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 13%, var(--color-background)); }',
    '.sl-chip[data-tone="warning"] { color: color-mix(in srgb, var(--color-warning) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 13%, var(--color-background)); }',
    '.sl-chip[data-tone="danger"] { color: color-mix(in srgb, var(--color-danger) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.sl-chip[data-tone="info"] { color: color-mix(in srgb, var(--color-info) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sl-av, .sl-logo { display: inline-grid; place-items: center; flex: none; inline-size: 1.9rem; block-size: 1.9rem; border-radius: var(--radius-full); font-size: 0.74rem; font-weight: 700; line-height: 1; color: color-mix(in srgb, var(--color-primary) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-primary) 15%, var(--color-background)); }',
    '.sl-logo { border-radius: var(--radius-md); }',
    '.sl-av[data-size="sm"] { inline-size: 1.5rem; block-size: 1.5rem; font-size: 0.66rem; }',
    '.sl-av[data-size="lg"], .sl-logo[data-size="lg"] { inline-size: 3.2rem; block-size: 3.2rem; font-size: var(--sc-body); }',
    '.sl-av[data-tone="1"], .sl-logo[data-tone="1"] { color: color-mix(in srgb, var(--color-secondary) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-secondary) 15%, var(--color-background)); }',
    '.sl-av[data-tone="2"], .sl-logo[data-tone="2"] { color: color-mix(in srgb, var(--color-success) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 15%, var(--color-background)); }',
    '.sl-av[data-tone="3"], .sl-logo[data-tone="3"] { color: color-mix(in srgb, var(--color-warning) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 15%, var(--color-background)); }',
    '.sl-av[data-tone="4"], .sl-logo[data-tone="4"] { color: color-mix(in srgb, var(--color-info) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-info) 15%, var(--color-background)); }',
    '.sl-av[data-tone="5"], .sl-logo[data-tone="5"] { color: color-mix(in srgb, var(--color-danger) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-danger) 15%, var(--color-background)); }',
    // Tables.
    '.sl-table-wrap { padding: 0; overflow: hidden; }',
    '.sl-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.sl-table th, .sl-table td { padding-block: var(--space-2); padding-inline: var(--space-3); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; }',
    '.sl-table th { color: var(--color-muted-text); font-weight: 700; background: var(--color-surface); }',
    '.sl-table th button { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; }',
    '.sl-table th button .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; transform: rotate(90deg); opacity: 0.35; }',
    '.scene[dir="rtl"] .sl-table th button .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sl-table th[aria-sort] button .hw-icon { opacity: 1; }',
    '.sl-table th[aria-sort="ascending"] button .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .sl-table th[aria-sort="ascending"] button .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.sl-table tbody tr { cursor: pointer; }',
    '.sl-table tbody tr:hover td { background: color-mix(in srgb, var(--color-primary) 5%, transparent); }',
    '.sl-table tfoot td { font-weight: 700; border-block-end: 0; }',
    '.sl-num { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sl-open { font-weight: 700; text-align: start; overflow-wrap: anywhere; }',
    '.sl-open:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sl-cell { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sl-cell > span { display: grid; min-inline-size: 0; }',
    '.sl-cell small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sl-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-6); text-align: center; }',
    '.sl-empty > .hw-icon { inline-size: 2.4rem; block-size: 2.4rem; color: var(--color-muted-text); }',
    '.sl-empty p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Tasks.
    '.sl-progress { display: grid; gap: var(--space-2); }',
    '.sl-quick { display: flex; flex-wrap: wrap; align-items: start; gap: var(--space-2); }',
    '.sl-quick > .sl-field { flex: 1 1 14rem; }',
    '.sl-tasks { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sl-task { display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; align-items: start; gap: var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); transition: opacity 0.2s; }',
    '.sl-task:last-child { border-block-end: 0; }',
    '.sl-task[data-done="true"] { opacity: 0.6; }',
    '.sl-task[data-done="true"] .sl-task-text { text-decoration: line-through; }',
    '.sl-task-main { display: grid; gap: 2px; min-inline-size: 0; }',
    '.sl-task-text { font-weight: 700; overflow-wrap: anywhere; }',
    '.sl-task-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); color: var(--color-muted-text); }',
    '.sl-task-meta button { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere; text-align: start; }',
    '.sl-time { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; color: var(--color-muted-text); white-space: nowrap; }',
    '.sl-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.3rem; block-size: 1.3rem; margin-block-start: 1px; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-full); color: var(--color-background); transition: background-color 0.15s, border-color 0.15s, transform 0.15s; }',
    '.sl-box:hover { border-color: var(--color-success); }',
    '.sl-box[aria-checked="true"] { background: var(--color-success); border-color: var(--color-success); }',
    '.sl-box[aria-checked="true"].sl-in { animation: sl-pop-tick 0.3s ease-out; }',
    '@keyframes sl-pop-tick { 50% { transform: scale(1.2); } }',
    '.sl-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sl-kind { display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-full); color: color-mix(in srgb, var(--color-primary) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-primary) 13%, var(--color-background)); }',
    '.sl-kind .hw-icon { inline-size: 0.95em; block-size: 0.95em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sl-kind[data-kind="call"] { color: color-mix(in srgb, var(--color-success) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 13%, var(--color-background)); }',
    '.sl-kind[data-kind="email"] { color: color-mix(in srgb, var(--color-info) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-info) 13%, var(--color-background)); }',
    '.sl-kind[data-kind="meeting"] { color: color-mix(in srgb, var(--color-secondary) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-secondary) 13%, var(--color-background)); }',
    '.sl-kind[data-kind="note"], .sl-kind[data-kind="next"] { color: color-mix(in srgb, var(--color-warning) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 13%, var(--color-background)); }',
    '.sl-kind[data-kind="won"] { color: var(--color-background); background: var(--color-success); }',
    '.sl-kind[data-kind="lost"] { color: var(--color-background); background: var(--color-danger); }',
    // Fields.
    '.sl-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }',
    '.sl-row2 { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr)); }',
    '.sl-field { display: grid; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.sl-field > label { font-weight: 700; }',
    '.sl-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sl-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sl-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.sl-input { resize: vertical; min-block-size: 4.5em; }',
    '.sl-error { color: var(--color-danger); }',
    '.sl-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sl-seg > button { padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: 0.78rem; transition: background-color 0.15s, color 0.15s; }',
    '.sl-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    // Overlays: veil, side panel, dialog, toast, drawer.
    '.sl-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.sl-veil.sl-in { animation: sl-fade 0.18s ease-out; }',
    '@keyframes sl-fade { from { opacity: 0; } }',
    '@keyframes sl-in-plus { from { opacity: 0; transform: translateX(28px); } }',
    '@keyframes sl-in-minus { from { opacity: 0; transform: translateX(-28px); } }',
    '.sl-side { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(28rem, 100%); background: var(--color-background); border-inline-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); }',
    '.sl-side.sl-in { animation: sl-in-plus 0.24s cubic-bezier(0.2, 0.7, 0.2, 1); }',
    '.scene[dir="rtl"] .sl-side.sl-in { animation-name: sl-in-minus; }',
    '.sl-side-bar { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sl-side-bar > div { display: grid; min-inline-size: 0; }',
    '.sl-side-bar h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; overflow-wrap: anywhere; }',
    '.sl-side-bar small { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.sl-side-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.sl-side-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-start: 1px solid var(--color-border); background: var(--color-surface); }',
    '.sl-ib { display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-md); color: var(--color-muted-text); border: 1px solid var(--color-border); transition: background-color 0.15s, color 0.15s; }',
    '.sl-ib:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.sl-ib .hw-icon { inline-size: 1.05em; block-size: 1.05em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sl-deal-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.sl-deal-value { display: grid; gap: 2px; }',
    '.sl-deal-value small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-deal-value strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.2; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.sl-steps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 3px; margin: 0; padding: 0; list-style: none; }',
    '.sl-steps button { display: grid; gap: 5px; inline-size: 100%; color: var(--color-muted-text); font-size: 0.74rem; text-align: center; overflow-wrap: anywhere; }',
    '.sl-steps button::before { content: ""; display: block; block-size: 6px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); transition: background-color 0.25s; }',
    '.sl-steps button:hover { color: var(--color-on-surface); }',
    '.sl-steps button[data-done="true"]::before { background: var(--color-primary); }',
    '.sl-steps button[aria-current="step"] { color: var(--color-on-surface); font-weight: 700; }',
    '.sl-steps[data-state="won"] button::before { background: var(--color-success); }',
    '.sl-steps[data-state="lost"] button[data-done="true"]::before { background: color-mix(in srgb, var(--color-danger) 45%, var(--color-background)); }',
    '.sl-banner { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; }',
    '.sl-banner > span { flex: 1 1 10rem; }',
    '.sl-banner .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sl-banner[data-tone="success"] { color: color-mix(in srgb, var(--color-success) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 13%, var(--color-background)); }',
    '.sl-banner[data-tone="danger"] { color: color-mix(in srgb, var(--color-danger) 82%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-danger) 11%, var(--color-background)); }',
    '.sl-sec { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); }',
    '.sl-sec-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sl-sec-title { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sl-next { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sl-next > span:first-child { flex: 1 1 10rem; font-weight: 700; overflow-wrap: anywhere; }',
    '.sl-people { display: grid; margin: 0; padding: 0; list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sl-people > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); font-size: var(--sc-small); }',
    '.sl-people > li + li { border-block-start: 1px solid var(--color-border); }',
    '.sl-people-text { display: grid; flex: 1 1 8rem; min-inline-size: 0; }',
    '.sl-people-text small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sl-people-text bdi, .sl-lines bdi, .sl-table bdi { white-space: nowrap; }',
    '.sl-people-text > button { font-weight: 700; text-align: start; }',
    '.sl-people-text > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sl-timeline { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sl-timeline > li { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); padding-block-end: var(--space-3); font-size: var(--sc-small); }',
    '.sl-timeline > li:not(:last-child)::after { content: ""; position: absolute; inset-inline-start: calc(1rem - 1px); inset-block: 2.15rem 0; inline-size: 2px; background: var(--color-border); }',
    '.sl-timeline p { margin: 0; overflow-wrap: anywhere; }',
    '.sl-timeline small { color: var(--color-muted-text); }',
    '.sl-timeline > li.sl-in { animation: sl-rise 0.3s ease-out; }',
    '.sl-profile { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.sl-profile > span { display: grid; min-inline-size: 0; flex: 1 1 10rem; }',
    '.sl-profile strong { font-size: var(--sc-h3); font-family: var(--font-heading); }',
    '.sl-profile small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sl-profile button { color: var(--color-accent-text); font-weight: 700; text-align: start; }',
    '.sl-lines { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sl-lines > li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sl-lines > li:last-child { border-block-end: 0; }',
    '.sl-lines > li > span:first-child { display: grid; min-inline-size: 0; }',
    '.sl-lines small { color: var(--color-muted-text); }',
    '.sl-lines b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.sl-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sl-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.sl-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(30rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sl-modal.sl-in { animation: sl-pop 0.2s cubic-bezier(0.2, 0.7, 0.2, 1); }',
    '@keyframes sl-pop { from { opacity: 0; transform: translateY(8px) scale(0.97); } }',
    '.sl-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.sl-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sl-modal p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-modal-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.sl-danger-btn { padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-danger); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); }',
    '.sl-keys { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sl-keys > li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sl-keys > li:last-child { border-block-end: 0; }',
    // Toasts sit at the start corner, clear of the side panel; over a panel's footer they rise above it.
    '.sl-toasts { pointer-events: none; display: flex; align-items: end; justify-content: start; padding: var(--space-4); }',
    '.sl-toasts[data-lift="true"] { padding-block-end: 4.75rem; }',
    '.sl-toast { pointer-events: auto; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sl-toast.sl-in { animation: sl-rise 0.24s ease-out; }',
    '.sl-toast > span { overflow-wrap: anywhere; }',
    '.sl-toast button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sl-toast .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sl-toast[data-tone="won"] > .hw-icon { color: var(--color-success); }',
    '.sl-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; align-content: start; gap: var(--space-3); inline-size: min(17rem, 85%); padding: var(--space-4); background: var(--color-background); box-shadow: var(--shadow-lg); overflow-y: auto; }',
    '.sl-drawer.sl-in { animation: sl-in-minus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sl-drawer.sl-in { animation-name: sl-in-plus; }',
    '.sl-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sl-drawer-head > div { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.sl-drawer-head .sl-mark { inline-size: 2rem; block-size: 2rem; padding-block-end: 0.45rem; }',
    '.sl-drawer-item { position: relative; display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sl-drawer-item[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 11%, transparent); font-weight: 700; }',
    '.sl-drawer-item .sl-badge { position: static; margin-inline-start: auto; }',
    // Signed out.
    '.sl-out { display: grid; place-items: center; min-block-size: max(30rem, var(--sc-view)); padding: var(--space-5) var(--space-3); background: color-mix(in srgb, var(--color-surface) 65%, var(--color-background)); }',
    '.sl-out-card { display: grid; justify-items: center; gap: var(--space-3); inline-size: min(24rem, 100%); padding: var(--space-6) var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); text-align: center; }',
    '.sl-out-card h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sl-out-card p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '@container (min-width: 52rem) {',
    '  .sl-grid2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.65fr); }',
    '  .sl-grid2[data-even="true"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    '}',
    '@container (max-width: 44rem) { .sl-table [data-col="next"], .sl-hint { display: none; } }',
    '@container (max-width: 34rem) {',
    '  .sl-app { grid-template-columns: minmax(0, 1fr); }',
    '  .sl-rail, .sl-brandname, .sl-kbd, .sl-due-label { display: none; }',
    '  .sl-menu-key { display: inline-flex; }',
    '  .sl-top { gap: var(--space-2); padding-inline: var(--space-3); }',
    '  .sl-search { position: static; flex-basis: 6rem; margin-inline-start: 0; }',
    '  .sl-results { inset-inline: var(--space-3); inline-size: auto; }',
    '  .sl-tools { gap: var(--space-1); }',
    '  .sl-tool-wrap { position: static; }',
    '  .sl-pop { inset-inline: var(--space-3); inline-size: auto; }',
    '  .sl-due { padding-inline: var(--space-2); }',
    '  .sl-head { padding-inline: var(--space-3); padding-block-start: var(--space-3); }',
    '  .sl-head[data-tabs="false"] { padding-block-end: var(--space-3); }',
    '  .sl-tabs { gap: 0 var(--space-4); }',
    '  .sl-main { padding: var(--space-3); gap: var(--space-3); }',
    '  .sl-panel { padding: var(--space-3); }',
    '  .hw-kpi-value { font-size: var(--sc-h3); }',
    '  .sl-board { grid-auto-columns: 84%; scroll-snap-type: x mandatory; }',
    '  .sl-find { flex-basis: 100%; max-inline-size: none; }',
    '  .sl-toolbar .sl-select { flex: 1 1 8rem; }',
    '  .sl-table th, .sl-table td { padding-inline: var(--space-2); }',
    '  .sl-table [data-col="owner"], .sl-table [data-col="close"], .sl-table [data-col="mail"], .sl-table [data-col="phone"], .sl-table [data-col="city"], .sl-table [data-col="people"], .sl-table [data-col="last"], .sl-table [data-col="count"] { display: none; }',
    '  .sl-cell .sl-av, .sl-cell .sl-logo { display: none; }',
    '  .sl-funnel > li { grid-template-columns: 4.5rem minmax(0, 1fr) auto; gap: var(--space-2); }',
    '  .sl-task { grid-template-columns: auto minmax(0, 1fr) auto; }',
    '  .sl-task > .sl-kind { display: none; }',
    '  .sl-modal { padding: var(--space-4); }',
    '  .sl-side-body { padding: var(--space-3); }',
    '}'
  ].join('\n');

  function start() {
    return {
      page: 'overview',
      fx: null,
      enter: null,
      team: 0,
      loading: false,
      exporting: false,
      drawer: false,
      pop: null,
      gq: '',
      gsel: 0,
      unread: [true, true, true, false],
      view: 0,
      owner: -1,
      band: 0,
      pq: '',
      sort: null,
      dir: 1,
      stageOf: {},
      order: null,
      prevStage: {},
      reasons: {},
      wonOn: {},
      next: {},
      acts: {},
      added: [],
      menu: null,
      boardX: 0,
      boardTo: null,
      landed: null,
      party: null,
      deal: null,
      person: null,
      company: null,
      actFilter: 0,
      noteDraft: '',
      nextEdit: false,
      nextDraft: { text: '', due: '' },
      dialog: null,
      lostFor: null,
      lostBefore: null,
      lostDraft: { r: -1, text: '' },
      draft: { company: '', name: '', value: '', stage: 0, owner: 0, close: '' },
      errors: {},
      ctab: 0,
      cq: '',
      ttab: 0,
      doneOf: {},
      tasksAdded: [],
      taskDraft: '',
      ticked: null,
      freshAct: null,
      toast: null,
      toastN: 0,
      toastSeen: 0,
      undo: null,
      focus: null,
      opener: null,
      dlgOpener: null,
      out: false
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }
  // Search ignores case, short vowels, the elongation stroke and the forms of alef.
  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .trim();
  }
  function put(obj, key, value) {
    var o = Object.assign({}, obj);
    o[key] = value;
    return o;
  }
  function isoOf(offset) {
    return new Date(TODAY + offset * DAY).toISOString().slice(0, 10);
  }
  function offsetOf(iso) {
    var t = Date.parse(String(iso) + 'T00:00:00Z');
    return isNaN(t) ? null : Math.round((t - TODAY) / DAY);
  }
  function sum(list, fn) {
    return list.reduce(function (s, x) {
      return s + fn(x);
    }, 0);
  }
  function still() {
    try {
      return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }
  function svg(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (a) {
      n.setAttribute(a, attrs[a]);
    });
    return n;
  }
  function niceTop(x) {
    var p = Math.pow(10, Math.floor(Math.log10(x)));
    var step = p / 2;
    return Math.ceil(x / step) * step;
  }
  // An amount as typed: Arabic or Persian digits, thousands separators, the Arabic decimal sign.
  function parseAmount(v) {
    var s = String(v)
      .replace(/[٠-٩]/g, function (c) {
        return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));
      })
      .replace(/[۰-۹]/g, function (c) {
        return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
      })
      .replace(/[,٬\s]/g, '')
      .replace('٫', '.');
    return s ? Number(s) : NaN;
  }
  // A drag just ended: the click its release makes must not open the deal (cleared right after that click).
  var dragEnd = false;

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var U = T.ui;
    var rtl = ctx.lang === 'ar';
    var keyed = {};
    var afters = [];
    var counters = [];
    // What this drawing shows once (an entrance, a landing card, a burst): read now, then forgotten.
    var enter = S.enter;
    var landed = S.landed;
    var party = S.party;
    var boardTo = S.boardTo;
    var fx = ctx.live && !S.out && !S.loading && S.fx !== S.page;
    if (ctx.live) ctx.keep({ enter: null, landed: null, party: null, boardTo: null, fx: S.loading ? S.fx : S.page });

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
      var n = b(cls || 'sl-ib', k, null, on, attrs);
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
    function avatar(letter, tone, size) {
      var a = el('span', 'sl-av', letter);
      a.setAttribute('aria-hidden', 'true');
      a.setAttribute('data-tone', String(tone % TONES.length));
      if (size) a.setAttribute('data-size', size);
      return a;
    }
    function logo(c, size) {
      var a = el('span', 'sl-logo', c == null ? '?' : T.companies[c][1]);
      a.setAttribute('aria-hidden', 'true');
      a.setAttribute('data-tone', String((c == null ? 0 : c) % TONES.length));
      if (size) a.setAttribute('data-size', size);
      return a;
    }
    function chip(tone, text, icon) {
      var c = el('span', 'sl-chip');
      if (tone) c.setAttribute('data-tone', tone);
      if (icon) c.appendChild(ctx.icon(icon));
      c.appendChild(el('span', null, text));
      return c;
    }
    function stagePill(stage) {
      return chip(TONE[stage], T.stages[stage]);
    }
    // Amounts in the identity's currency: ctx.money (a node), or as text where only text fits (an aria-label, an
    // option). short() is the compact form (1.2M, 950K).
    function money(v) {
      return ctx.money(Math.round(v));
    }
    function moneyText(v) {
      return ctx.moneyText(Math.round(v));
    }
    function compactOpts(v) {
      return { notation: 'compact', maximumFractionDigits: v >= 1e6 ? 2 : 0 };
    }
    function compact(v) {
      return ctx.compact(v, compactOpts(v));
    }
    function short(v) {
      return ctx.money(v, compactOpts(v));
    }
    function shortText(v) {
      return ctx.moneyText(v, compactOpts(v));
    }
    function hold(tag, cls, node) {
      var n = el(tag, cls);
      n.appendChild(node);
      return n;
    }
    function pct(p) {
      return ctx.num(p, { style: 'percent', maximumFractionDigits: 0 });
    }
    function plural(forms, n) {
      var r = n % 100;
      var i = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : r >= 3 && r <= 10 ? 3 : 4;
      return fill(forms[i], { n: ctx.num(n) });
    }
    // A day (days from today) in the identity's calendar.
    function dateText(offset) {
      var d = new Date(TODAY + offset * DAY);
      return ctx.date(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), {
        day: 'numeric',
        month: 'long'
      });
    }
    function dueText(offset) {
      return offset < 0 ? U.overdue : offset === 0 ? U.today : offset === 1 ? U.tomorrow : dateText(offset);
    }
    function dueTone(offset) {
      return offset < 0 ? 'danger' : offset === 0 ? 'warning' : null;
    }
    function time(h, m) {
      return ctx.num(h) + ':' + ctx.num(m, { minimumIntegerDigits: 2 });
    }
    function meter(share, tone) {
      var m = el('span', 'sl-hbar');
      var f = el('span');
      f.style.inlineSize = Math.max(0, Math.min(100, share * 100)).toFixed(1) + '%';
      if (tone != null) f.setAttribute('data-tone', String(tone));
      m.appendChild(f);
      return m;
    }
    function bdi(text) {
      return el('bdi', null, text);
    }
    function field(label, control, error, hint) {
      var f = el('div', 'sl-field');
      var id = 'sl-f-' + control.getAttribute('data-k');
      var l = el('label', null, label);
      l.setAttribute('for', id);
      control.id = id;
      f.appendChild(l);
      f.appendChild(control);
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'sl-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      } else if (hint) f.appendChild(el('span', 'sl-muted', hint));
      return f;
    }
    function input(k, value, onInput, type, ltr) {
      var n = el('input', 'sl-input');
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
    function area(k, value, onInput) {
      var n = el('textarea', 'sl-input');
      n.value = value;
      n.setAttribute('data-k', k);
      keyed[k] = n;
      n.addEventListener('input', function () {
        onInput(n.value);
      });
      return n;
    }
    function select(k, options, current, onChange, cls) {
      var s = el('select', cls || 'sl-input');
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
    function seg(items, current, kp, pick, label) {
      var g = el('div', 'sl-seg');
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
    // Tabs with arrow keys (the chosen one is the Tab stop).
    function tabs(items, current, kp, pick, counts, label) {
      var t = el('div', 'sl-tabs');
      t.setAttribute('role', 'tablist');
      if (label) t.setAttribute('aria-label', label);
      items.forEach(function (it, i) {
        var tb = b(
          null,
          kp + i,
          null,
          function () {
            if (i !== current) pick(i);
          },
          { role: 'tab', 'aria-selected': String(i === current), tabindex: i === current ? '0' : '-1' }
        );
        tb.appendChild(el('span', null, it));
        if (counts) tb.appendChild(el('small', null, ctx.num(counts[i])));
        t.appendChild(tb);
      });
      t.addEventListener('keydown', function (e) {
        var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
        var to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : step ? current + step : null;
        if (to == null) return;
        e.preventDefault();
        to = (to + items.length) % items.length;
        if (to !== current) pick(to, kp + to);
      });
      return t;
    }
    function panel(title, extra) {
      var p = el('section', 'sl-panel');
      var h = el('div', 'sl-panel-head');
      h.appendChild(el('h3', null, title));
      if (extra) h.appendChild(extra);
      p.appendChild(h);
      return p;
    }
    function skel(height) {
      var s = el('span', 'sl-skel');
      s.setAttribute('aria-hidden', 'true');
      if (height) s.style.blockSize = height;
      return s;
    }
    // A number that counts up when its page first shows (not when motion is reduced).
    function counted(node, to, format) {
      node.textContent = format(to);
      if (fx && !still()) counters.push([node, to, format]);
      return node;
    }

    /* ---------- the data as it stands ---------- */

    function personName(i) {
      return T.people[i][0];
    }
    function contactName(d) {
      return d.contact != null ? personName(d.contact) : '';
    }
    function dealsNow() {
      var list = DEALS.map(function (x) {
        var id = x[0];
        var c = T.companies[x[1]];
        return {
          id: id,
          company: x[1],
          name: c[0],
          offer: T.offers[x[2]],
          value: x[3],
          seed: x[4],
          stage: S.stageOf[id] || x[4],
          owner: x[5],
          contact: x[6],
          close: x[7],
          next: S.next[id] || (x[8] >= 0 ? { t: x[8], text: '', due: x[9] } : null),
          reason: S.reasons[id] != null ? S.reasons[id] : x[10],
          added: false
        };
      });
      S.added.forEach(function (a) {
        list.push({
          id: a.id,
          company: a.company,
          name: a.company != null ? T.companies[a.company][0] : a.companyText,
          offer: a.name,
          value: a.value,
          seed: a.stage,
          stage: S.stageOf[a.id] || a.stage,
          owner: a.owner,
          contact: a.company != null ? firstPerson(a.company) : null,
          close: a.close,
          next: S.next[a.id] || null,
          reason: S.reasons[a.id] != null ? S.reasons[a.id] : -1,
          added: true
        });
      });
      var order = orderOf(list);
      list.sort(function (p, q) {
        return order.indexOf(p.id) - order.indexOf(q.id);
      });
      return list;
    }
    function firstPerson(c) {
      for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i][0] === c) return i;
      return null;
    }
    function orderOf(list) {
      if (S.order) return S.order;
      return S.added
        .map(function (a) {
          return a.id;
        })
        .reverse()
        .concat(
          DEALS.map(function (x) {
            return x[0];
          })
        )
        .filter(function (id) {
          return list
            ? list.some(function (d) {
                return d.id === id;
              })
            : true;
        });
    }
    var deals = dealsNow();
    var byId = {};
    deals.forEach(function (d) {
      byId[d.id] = d;
    });
    function isOpen(d) {
      return OPEN.indexOf(d.stage) !== -1;
    }
    function nextText(n) {
      return n.text ? n.text : T.nexts[n.t];
    }
    function firstIn(stage) {
      for (var i = 0; i < deals.length; i++) if (deals[i].stage === stage) return deals[i].id;
      return null;
    }
    function dealName(id) {
      return byId[id] ? byId[id].name : '';
    }

    function tasksNow() {
      var list = TASKS.map(function (x) {
        var d = byId[x[3]];
        return {
          id: x[0],
          kind: x[1],
          text: fill(T.tasks[x[2]], { person: d ? contactName(d) : '', company: d ? d.name : '' }),
          deal: x[3],
          due: x[4],
          h: x[5],
          m: x[6],
          done: S.doneOf[x[0]] != null ? S.doneOf[x[0]] : x[7]
        };
      });
      S.tasksAdded.forEach(function (a) {
        list.push({
          id: a.id,
          kind: a.p != null ? 'call' : 'next',
          text: a.p != null ? fill(T.tasks[9], { person: personName(a.p) }) : a.text,
          deal: null,
          person: a.p,
          due: 0,
          h: a.h,
          m: a.m,
          done: !!S.doneOf[a.id]
        });
      });
      return list;
    }
    var tasks = tasksNow();
    var dueCount = tasks.filter(function (t) {
      return !t.done && t.due <= 0;
    }).length;

    // The overview's numbers for a team (0 = every team).
    function stats(team) {
      var reps = REPS.map(function (r, i) {
        return i;
      }).filter(function (i) {
        return !team || REPS[i][0] === team;
      });
      var mine = deals.filter(function (d) {
        return reps.indexOf(d.owner) !== -1;
      });
      var open = mine.filter(isOpen);
      var won = mine.filter(function (d) {
        return d.stage === 'won';
      });
      var lost = mine.filter(function (d) {
        return d.stage === 'lost';
      });
      var teams = team ? [team] : [1, 2, 3];
      var wonValue =
        sum(reps, function (i) {
          return REPS[i][2];
        }) +
        sum(won, function (d) {
          return d.value;
        });
      var wonN =
        sum(reps, function (i) {
          return REPS[i][3];
        }) + won.length;
      var lostN =
        sum(reps, function (i) {
          return REPS[i][4];
        }) + lost.length;
      var months = [0, 1, 2, 3, 4].map(function (m) {
        return sum(teams, function (t) {
          return REV[t - 1][m];
        });
      });
      months.push(
        sum(teams, function (t) {
          return NOV[t - 1];
        }) +
          sum(won, function (d) {
            return d.value;
          })
      );
      return {
        reps: reps.map(function (i) {
          var w = won.filter(function (d) {
            return d.owner === i;
          });
          return {
            i: i,
            won:
              REPS[i][2] +
              sum(w, function (d) {
                return d.value;
              }),
            n: REPS[i][3] + w.length,
            quota: REPS[i][1]
          };
        }),
        pipeline: sum(open, function (d) {
          return d.value;
        }),
        weighted: sum(open, function (d) {
          return d.value * PROB[d.stage];
        }),
        won: wonValue,
        wonN: wonN,
        rate: wonN / Math.max(1, wonN + lostN),
        avg: wonValue / Math.max(1, wonN),
        quota: sum(reps, function (i) {
          return REPS[i][1];
        }),
        months: months,
        sources: [0, 1, 2, 3, 4, 5].map(function (s) {
          return sum(teams, function (t) {
            return SOURCES[t - 1][s];
          });
        }),
        funnel: [0, 1, 2, 3]
          .map(function (s) {
            return sum(teams, function (t) {
              return FUNNEL[t - 1][s];
            });
          })
          .concat([wonN])
      };
    }

    /* ---------- state changes ---------- */

    function say(patch, key, vars, undoable) {
      var n = S.toastN + 1;
      vars = vars || {};
      patch.toast = {
        k: key,
        deal: vars.deal != null ? vars.deal : null,
        stage: vars.stage || null,
        p: vars.p != null ? vars.p : null,
        id: n,
        undo: !!undoable
      };
      patch.toastN = n;
      if (!undoable) patch.undo = null;
      ctx.set(patch);
      ctx.later(4500, function (s) {
        if (s.toast && s.toast.id === n) s.toast = null;
      });
    }
    function go(page, extra) {
      ctx.set(
        Object.assign(
          { page: page, pop: null, drawer: false, menu: null, deal: null, person: null, company: null, dialog: null },
          extra || {}
        )
      );
      ctx.reveal(0);
    }
    function openPanel(patch, opener) {
      var was = S.deal != null || S.person != null || S.company != null;
      patch.focus = 'panel-close';
      patch.opener = opener || null;
      patch.pop = null;
      patch.menu = null;
      patch.drawer = false;
      patch.errors = {};
      patch.nextEdit = false;
      patch.noteDraft = '';
      patch.actFilter = 0;
      if (!('deal' in patch)) patch.deal = null;
      if (!('person' in patch)) patch.person = null;
      if (!('company' in patch)) patch.company = null;
      patch.enter = was ? null : 'panel';
      ctx.set(patch);
    }
    function openDeal(id, opener) {
      openPanel({ deal: id }, opener);
    }
    function closePanel() {
      ctx.set({ deal: null, person: null, company: null, nextEdit: false, errors: {}, focus: S.opener });
    }
    function openDialog(patch, focusK, opener) {
      patch.focus = focusK;
      patch.dlgOpener = opener || null;
      patch.pop = null;
      patch.menu = null;
      patch.errors = {};
      patch.enter = 'dialog';
      ctx.set(patch);
    }
    function closeDialog() {
      ctx.set({ dialog: null, errors: {}, focus: S.dlgOpener });
    }
    function openNew(stage, opener, company) {
      openDialog(
        {
          dialog: 'new',
          draft: { company: company || '', name: '', value: '', stage: stage || 0, owner: 0, close: '' }
        },
        'nd-company',
        opener
      );
    }
    // Esc closes what is on top: a dialog, a card's menu, a side panel, then a popover or the drawer.
    function closeTop() {
      if (S.dialog) {
        closeDialog();
        return true;
      }
      if (S.menu != null) {
        ctx.set({ menu: null, focus: 'move-' + S.menu });
        return true;
      }
      if (S.deal != null || S.person != null || S.company != null) {
        closePanel();
        return true;
      }
      if (S.pop) {
        ctx.set({ pop: null, focus: S.pop === 'search' ? 'gsearch' : 'pop-' + S.pop });
        return true;
      }
      if (S.drawer) {
        ctx.set({ drawer: false, focus: 'menu-key' });
        return true;
      }
      return false;
    }
    function typing(t) {
      return t && t.closest && t.closest('input, textarea, select');
    }
    function onKey(e) {
      if (e.key === 'Escape' && closeTop()) {
        e.preventDefault();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (keyed.gsearch) keyed.gsearch.focus();
      } else if (e.key === '/' && !typing(e.target) && keyed.gsearch && !S.dialog && S.deal == null) {
        e.preventDefault();
        keyed.gsearch.focus();
      }
    }
    // Tab stays inside an open dialog or panel.
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.offsetParent !== null && n.tabIndex !== -1;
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
    // The element a change asked for takes the focus once the scene is on screen.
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

    // A deal moved to a stage (before another deal, or last in it): the new order, stage and history, and what
    // undoes it. Null when nothing changes.
    function movePatch(id, stage, beforeId, act) {
      var d = byId[id];
      if (!d) return null;
      var was = orderOf(deals).slice();
      var order = was.filter(function (x) {
        return x !== id;
      });
      var at = beforeId != null ? order.indexOf(beforeId) : -1;
      if (at === -1) {
        var last = -1;
        order.forEach(function (x, i) {
          if (byId[x] && byId[x].stage === stage) last = i;
        });
        at = last === -1 ? order.length : last + 1;
      }
      order.splice(at, 0, id);
      if (stage === d.stage && order.join() === was.join()) return null;
      var patch = {
        order: order,
        menu: null,
        landed: id,
        boardTo: stage,
        stageOf: put(S.stageOf, id, stage),
        undo: {
          kind: 'move',
          id: id,
          stage: d.stage,
          order: was,
          acts: (S.acts[id] || []).length
        }
      };
      if (stage !== d.stage || act) {
        var entry =
          act ||
          (stage === 'won'
            ? { k: 'won' }
            : stage === 'lost'
              ? { k: 'lost', r: S.lostDraft.r, text: S.lostDraft.text.trim() }
              : { k: 'stage', s: stage });
        patch.acts = put(S.acts, id, (S.acts[id] || []).concat([entry]));
        patch.prevStage = put(S.prevStage, id, d.stage);
        if (stage === 'won') patch.wonOn = put(S.wonOn, id, 0);
      }
      return patch;
    }
    function moveDeal(id, stage, beforeId, focusK) {
      var d = byId[id];
      if (!d) return;
      if (stage === 'lost' && d.stage !== 'lost') {
        openDialog(
          { dialog: 'lost', lostFor: id, lostBefore: beforeId, lostDraft: { r: -1, text: '' } },
          'lost-reason',
          focusK
        );
        return;
      }
      var patch = movePatch(id, stage, beforeId);
      if (!patch) {
        ctx.set({ menu: null, focus: focusK || null });
        return;
      }
      patch.focus = focusK || null;
      if (stage === 'won' && d.stage !== 'won') patch.party = { id: id, at: S.deal === id ? 'panel' : 'board' };
      say(patch, stage === 'won' && d.stage !== 'won' ? 'won' : 'moved', { deal: id, stage: stage }, true);
    }
    function undoIt() {
      var u = S.undo;
      if (!u) return;
      if (u.kind === 'move') {
        ctx.set({
          stageOf: put(S.stageOf, u.id, u.stage),
          order: u.order,
          acts: put(S.acts, u.id, (S.acts[u.id] || []).slice(0, u.acts)),
          undo: null,
          toast: null,
          landed: u.id,
          boardTo: u.stage,
          focus: S.page === 'pipeline' && S.view === 0 ? 'open-' + u.id : null
        });
      } else if (u.kind === 'task') {
        ctx.set({ doneOf: put(S.doneOf, u.id, false), undo: null, toast: null, focus: 'tick-' + u.id });
      }
    }

    /* ---------- the drag between stages (pointer: mouse or pen; touch uses the menu) ---------- */

    function dragStart(e, li, d) {
      if (!ctx.live || e.button !== 0 || e.pointerType === 'touch' || e.isPrimary === false) return;
      if (e.target.closest('.sl-move, .sl-menu')) return;
      var app = li.closest('.sl-app');
      var pane = li.closest('.sl-board');
      if (!app || !pane) return;
      var top = li.getRootNode();
      var sx = e.clientX;
      var sy = e.clientY;
      var started = false;
      var ghost = null;
      var line = null;
      var over = null;
      var before = null;
      var grab = null;
      var last = null;
      var frame = 0;
      var dx = 0;
      var dy = 0;
      var win = null;
      try {
        win = top.host && top.host.closest ? top.host.closest('.stage-window') : null;
      } catch (err) {
        win = null;
      }
      function begin() {
        var r = li.getBoundingClientRect();
        grab = { x: sx - r.left, y: sy - r.top };
        ghost = el('div', 'sl-ghost');
        ghost.setAttribute('aria-hidden', 'true');
        var copy = li.cloneNode(true);
        copy.classList.remove('sl-landed');
        Array.prototype.forEach.call(copy.querySelectorAll('[data-k], [id], .sl-menu'), function (n) {
          if (n.classList.contains('sl-menu')) n.parentNode.removeChild(n);
          n.removeAttribute('data-k');
          n.removeAttribute('id');
        });
        copy.style.inlineSize = r.width + 'px';
        ghost.appendChild(copy);
        app.appendChild(ghost);
        line = el('li', 'sl-drop-line');
        line.setAttribute('aria-hidden', 'true');
        li.classList.add('sl-dragging');
        app.classList.add('sl-drag-on');
        try {
          li.setPointerCapture(e.pointerId);
        } catch (err) {
          /* the pointer is gone already */
        }
      }
      // The stage under the pointer, and the card the dragged one would land before.
      function locate(x, y) {
        var hit = top.elementFromPoint(x, y);
        var col = hit && hit.closest ? hit.closest('.sl-col') : null;
        if (col && !pane.contains(col)) col = null;
        if (col !== over) {
          if (over) {
            over.classList.remove('sl-over');
            over.querySelector('.sl-col-plus').textContent = '';
          }
          over = col;
          if (over) {
            over.classList.add('sl-over');
            if (over.getAttribute('data-stage') !== d.stage) {
              var plusBox = over.querySelector('.sl-col-plus');
              plusBox.textContent = '+ ';
              plusBox.appendChild(money(d.value));
            }
          }
        }
        before = null;
        if (!over) {
          if (line.parentNode) line.parentNode.removeChild(line);
          return;
        }
        var list = over.querySelector('.sl-cards');
        var cards = Array.prototype.filter.call(list.children, function (n) {
          return n.classList.contains('sl-card') && n !== li;
        });
        var at = null;
        for (var i = 0; i < cards.length; i++) {
          var cr = cards[i].getBoundingClientRect();
          if (y < cr.top + cr.height / 2) {
            at = cards[i];
            break;
          }
        }
        before = at ? Number(at.getAttribute('data-deal')) : null;
        var ref = at || list.querySelector('.sl-col-empty');
        if (line.parentNode !== list || line.nextSibling !== ref) list.insertBefore(line, ref);
      }
      function tick() {
        frame = 0;
        if (!started || !last || !ghost) return;
        var ev = last;
        // The ghost follows the pointer (its spot without the move is measured again: the window may scroll).
        var g = ghost.getBoundingClientRect();
        var ox = g.left - dx;
        var oy = g.top - dy;
        dx = ev.clientX - grab.x - ox;
        dy = ev.clientY - grab.y - oy;
        ghost.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
        locate(ev.clientX, ev.clientY);
        // Near the board's sides it scrolls; near the window's top and bottom the window does.
        var more = false;
        var pr = pane.getBoundingClientRect();
        var edge = 56;
        if (ev.clientX < pr.left + edge && ev.clientX > pr.left - 40) {
          pane.scrollLeft -= Math.ceil((pr.left + edge - ev.clientX) / 5);
          more = true;
        } else if (ev.clientX > pr.right - edge && ev.clientX < pr.right + 40) {
          pane.scrollLeft += Math.ceil((ev.clientX - pr.right + edge) / 5);
          more = true;
        }
        if (win) {
          var wr = win.getBoundingClientRect();
          if (ev.clientY < wr.top + 36 && ev.clientY > wr.top - 40) {
            win.scrollTop -= 8;
            more = true;
          } else if (ev.clientY > wr.bottom - 36 && ev.clientY < wr.bottom + 40) {
            win.scrollTop += 8;
            more = true;
          }
        }
        if (more) frame = root.requestAnimationFrame(tick);
      }
      function onMove(ev) {
        if (ev.pointerId !== e.pointerId) return;
        if (!li.isConnected) return stop(null);
        if (!started) {
          if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return;
          started = true;
          begin();
        }
        ev.preventDefault();
        last = ev;
        if (!frame) frame = root.requestAnimationFrame(tick);
      }
      function onUp(ev) {
        if (ev.pointerId !== e.pointerId) return;
        stop(ev.type === 'pointerup' ? ev : null);
      }
      function onEsc(ev) {
        if (ev.key !== 'Escape' || !started) return;
        ev.preventDefault();
        ev.stopPropagation();
        stop(null);
      }
      function stop(drop) {
        app.removeEventListener('pointermove', onMove);
        app.removeEventListener('pointerup', onUp);
        app.removeEventListener('pointercancel', onUp);
        app.removeEventListener('keydown', onEsc, true);
        if (frame) root.cancelAnimationFrame(frame);
        frame = 0;
        if (!started) return;
        dragEnd = true;
        root.setTimeout(function () {
          dragEnd = false;
        }, 0);
        if (drop && li.isConnected) locate(drop.clientX, drop.clientY);
        try {
          li.releasePointerCapture(e.pointerId);
        } catch (err) {
          /* already released */
        }
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (line && line.parentNode) line.parentNode.removeChild(line);
        li.classList.remove('sl-dragging');
        app.classList.remove('sl-drag-on');
        var target = over;
        if (over) {
          over.classList.remove('sl-over');
          over.querySelector('.sl-col-plus').textContent = '';
        }
        if (!drop || !target || !li.isConnected) return;
        moveDeal(d.id, target.getAttribute('data-stage'), before, 'open-' + d.id);
      }
      app.addEventListener('pointermove', onMove);
      app.addEventListener('pointerup', onUp);
      app.addEventListener('pointercancel', onUp);
      app.addEventListener('keydown', onEsc, true);
    }

    // A short burst of confetti over a node (a won deal), drawn in the layer so nothing clips or scrolls it.
    function burst(target) {
      if (!ctx.live || still() || !target || !target.isConnected) return;
      var box = el('div', 'sl-burst-layer');
      box.setAttribute('aria-hidden', 'true');
      ctx.layer.appendChild(box);
      var lr = box.getBoundingClientRect();
      var tr = target.getBoundingClientRect();
      var origin = el('span', 'sl-burst');
      origin.style.insetBlockStart = (tr.top - lr.top + tr.height / 2).toFixed(1) + 'px';
      origin.style.insetInlineStart =
        (rtl ? lr.right - (tr.left + tr.width / 2) : tr.left + tr.width / 2 - lr.left).toFixed(1) + 'px';
      box.appendChild(origin);
      var tones = ['primary', 'secondary', 'success', 'warning', 'info'];
      for (var i = 0; i < 28; i++) {
        var bit = el('span', 'sl-bit');
        bit.setAttribute('data-tone', tones[i % tones.length]);
        if (i % 3 === 0) bit.setAttribute('data-shape', 'strip');
        origin.appendChild(bit);
        if (!bit.animate) continue;
        var a = (i / 28) * Math.PI * 2 + ((i * 7) % 5) * 0.09;
        var r = 48 + ((i * 29) % 46);
        var x = Math.cos(a) * r;
        var y = Math.sin(a) * r * 0.8 - 22;
        bit.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
            {
              transform:
                'translate(calc(-50% + ' +
                x.toFixed(1) +
                'px), calc(-50% + ' +
                y.toFixed(1) +
                'px)) rotate(' +
                i * 53 +
                'deg)',
              opacity: 1,
              offset: 0.5
            },
            {
              transform:
                'translate(calc(-50% + ' +
                (x * 1.2).toFixed(1) +
                'px), calc(-50% + ' +
                (y + 54).toFixed(1) +
                'px)) rotate(' +
                i * 97 +
                'deg) scale(0.85)',
              opacity: 0
            }
          ],
          { duration: 1050 + (i % 5) * 90, easing: 'cubic-bezier(0.16, 0.8, 0.3, 1)', fill: 'forwards' }
        );
      }
      root.setTimeout(function () {
        if (box.parentNode) box.parentNode.removeChild(box);
      }, 1800);
    }

    function drawToast() {
      var t = S.toast;
      if (!t) return;
      var wrap = el('div', 'sl-toasts');
      if (S.deal != null || S.company != null) wrap.setAttribute('data-lift', 'true');
      var box = el('div', 'sl-toast');
      box.setAttribute('role', 'status');
      if (t.k === 'won') box.setAttribute('data-tone', 'won');
      if (t.id !== S.toastSeen) {
        box.classList.add('sl-in');
        if (ctx.live) ctx.keep({ toastSeen: t.id });
      }
      box.appendChild(ctx.icon('check'));
      box.appendChild(
        el(
          'span',
          null,
          fill(T.toasts[t.k], {
            name: t.deal != null ? dealName(t.deal) : '',
            stage: t.stage ? T.stages[t.stage] : '',
            person: t.p != null ? personName(t.p) : ''
          })
        )
      );
      if (t.undo && S.undo) box.appendChild(b(null, 'toast-undo', U.undo, undoIt));
      wrap.appendChild(box);
      ctx.layer.appendChild(wrap);
    }
    ctx.layer.addEventListener('keydown', onKey);

    /* ---------- signed out ---------- */

    if (S.out) {
      var outPage = el('div', 'sl-out');
      var outCard = el('div', 'sl-out-card');
      var outMark = el('span', 'sl-mark');
      outMark.setAttribute('aria-hidden', 'true');
      outMark.appendChild(el('span'));
      outMark.appendChild(el('span'));
      outMark.appendChild(el('span'));
      outCard.appendChild(outMark);
      outCard.appendChild(el('h2', null, T.out[0]));
      outCard.appendChild(el('p', null, T.out[1]));
      outCard.appendChild(
        primary(T.out[2], 'sign-in', function () {
          say({ out: false, focus: 'gsearch' }, 'welcome');
        })
      );
      outPage.appendChild(outCard);
      drawToast();
      focusLater();
      return outPage;
    }

    /* ---------- the frame: rail and top navigation ---------- */

    var app = el('div', 'sl-app');
    app.addEventListener('keydown', onKey);
    app.addEventListener('click', function (e) {
      if (S.pop && !e.target.closest('[data-pop]')) ctx.set({ pop: null });
      else if (S.menu != null && !e.target.closest('.sl-menu, .sl-move')) ctx.set({ menu: null });
    });

    function mark() {
      var m = el('span', 'sl-mark');
      m.setAttribute('aria-hidden', 'true');
      m.appendChild(el('span'));
      m.appendChild(el('span'));
      m.appendChild(el('span'));
      return m;
    }
    function dueBadge() {
      if (!dueCount) return null;
      var n = el('span', 'sl-badge', ctx.num(dueCount));
      n.setAttribute('aria-hidden', 'true');
      return n;
    }

    var rail = el('nav', 'sl-rail');
    rail.setAttribute('aria-label', T.nav);
    rail.appendChild(mark());
    rail.appendChild(
      ib('sl-rail-add', 'rail-add', 'plus', T.pipeline.add, function () {
        openNew(0, 'rail-add');
      })
    );
    PAGES.forEach(function (p) {
      var it = b('sl-rail-item', 'nav-' + p, null, function () {
        if (S.page !== p) go(p);
      });
      it.setAttribute('data-page', p);
      if (S.page === p) it.setAttribute('aria-current', 'page');
      it.appendChild(ctx.icon(ICONS[p]));
      it.appendChild(el('span', null, T.pages[p]));
      if (p === 'tasks' && dueCount) {
        it.appendChild(dueBadge());
        it.setAttribute('aria-label', T.pages[p] + ' (' + fill(U.dueAria, { n: ctx.num(dueCount) }) + ')');
      }
      rail.appendChild(it);
    });
    app.appendChild(rail);

    var body = el('div', 'sl-body');
    var topbar = el('header', 'sl-top');
    topbar.appendChild(
      ib(
        'sl-tool sl-menu-key',
        'menu-key',
        'menu',
        U.menu,
        function () {
          ctx.set({ drawer: true, pop: null, menu: null, enter: 'drawer', focus: 'drawer-' + S.page });
        },
        { 'aria-expanded': String(!!S.drawer) }
      )
    );
    var brand = el('div', 'sl-brandname');
    brand.appendChild(el('span', null, ctx.brand));
    brand.appendChild(el('small', null, T.app));
    topbar.appendChild(brand);

    // The global search, with its results grouped under the field.
    function results(q) {
      q = norm(q);
      if (!q) return [];
      var out = [];
      deals
        .filter(function (d) {
          return norm(d.name + ' ' + d.offer + ' ' + contactName(d)).indexOf(q) !== -1;
        })
        .slice(0, 4)
        .forEach(function (d) {
          out.push({ type: 0, id: d.id });
        });
      T.people
        .map(function (p, i) {
          return i;
        })
        .filter(function (i) {
          var p = T.people[i];
          return norm(p[0] + ' ' + p[2] + ' ' + T.companies[PEOPLE[i][0]][0]).indexOf(q) !== -1;
        })
        .slice(0, 3)
        .forEach(function (i) {
          out.push({ type: 1, id: i });
        });
      T.companies
        .map(function (c, i) {
          return i;
        })
        .filter(function (i) {
          var c = T.companies[i];
          return norm(c[0] + ' ' + c[2] + ' ' + c[3]).indexOf(q) !== -1;
        })
        .slice(0, 3)
        .forEach(function (i) {
          out.push({ type: 2, id: i });
        });
      return out;
    }
    function openResult(r) {
      if (r.type === 0) openPanel({ deal: r.id }, 'gsearch');
      else if (r.type === 1) openPanel({ person: r.id }, 'gsearch');
      else openPanel({ company: r.id }, 'gsearch');
    }
    var found = results(S.gq);
    var gs = el('div', 'sl-search');
    gs.setAttribute('data-pop', 'search');
    var gbox = el('label', 'sl-search-box');
    gbox.appendChild(ctx.icon('search'));
    var gi = el('input');
    gi.type = 'search';
    gi.value = S.gq;
    gi.placeholder = U.searchShort;
    gi.setAttribute('aria-label', U.search);
    gi.setAttribute('role', 'combobox');
    gi.setAttribute('aria-autocomplete', 'list');
    gi.setAttribute('aria-controls', 'sl-gs-list');
    gi.setAttribute('aria-expanded', String(S.pop === 'search'));
    gi.setAttribute('autocomplete', 'off');
    gi.setAttribute('data-k', 'gsearch');
    keyed.gsearch = gi;
    if (S.pop === 'search' && found.length) gi.setAttribute('aria-activedescendant', 'sl-gs-' + S.gsel);
    gi.addEventListener('input', function () {
      var v = gi.value;
      ctx.set({ gq: v, gsel: 0, pop: v.trim() ? 'search' : null, enter: S.pop === 'search' ? null : 'pop' });
    });
    gi.addEventListener('click', function () {
      if (S.gq.trim() && S.pop !== 'search') ctx.set({ pop: 'search', enter: 'pop' });
    });
    gi.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!found.length) return;
        e.preventDefault();
        if (S.pop !== 'search') return ctx.set({ pop: 'search', gsel: 0, enter: 'pop' });
        ctx.set({ gsel: (S.gsel + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length });
      } else if (e.key === 'Enter' && S.pop === 'search' && found[S.gsel]) {
        e.preventDefault();
        openResult(found[S.gsel]);
      }
    });
    gbox.appendChild(gi);
    var kbd = el('span', 'sl-kbd', U.keys);
    kbd.setAttribute('dir', 'ltr');
    kbd.setAttribute('aria-hidden', 'true');
    gbox.appendChild(kbd);
    gs.appendChild(gbox);
    if (S.pop === 'search') {
      var rs = el('div', 'sl-results');
      if (enter === 'pop') rs.classList.add('sl-in');
      rs.id = 'sl-gs-list';
      rs.setAttribute('role', 'listbox');
      rs.setAttribute('aria-label', U.search);
      if (!found.length) rs.appendChild(el('p', 'sl-empty-line', fill(U.noResults, { q: S.gq.trim() })));
      var shownType = -1;
      found.forEach(function (r, n) {
        if (r.type !== shownType) {
          shownType = r.type;
          var gl = el('span', 'sl-group-label', U.results[r.type]);
          gl.setAttribute('role', 'presentation');
          rs.appendChild(gl);
        }
        var o = b(
          'sl-option',
          'gs-' + n,
          null,
          function () {
            openResult(r);
          },
          { role: 'option', 'aria-selected': String(n === S.gsel), tabindex: '-1' }
        );
        o.id = 'sl-gs-' + n;
        var tx = el('span');
        if (r.type === 0) {
          var d = byId[r.id];
          o.appendChild(logo(d.company));
          tx.appendChild(el('strong', null, d.name));
          tx.appendChild(el('small', null, d.offer + ' · ' + T.stages[d.stage]));
          o.appendChild(tx);
          o.appendChild(hold('b', null, short(d.value)));
        } else if (r.type === 1) {
          var p = T.people[r.id];
          o.appendChild(avatar(p[1], r.id));
          tx.appendChild(el('strong', null, p[0]));
          tx.appendChild(el('small', null, p[2] + ' · ' + T.companies[PEOPLE[r.id][0]][0]));
          o.appendChild(tx);
        } else {
          var c = T.companies[r.id];
          o.appendChild(logo(r.id));
          tx.appendChild(el('strong', null, c[0]));
          tx.appendChild(el('small', null, c[2] + ' · ' + c[3]));
          o.appendChild(tx);
        }
        rs.appendChild(o);
      });
      gs.appendChild(rs);
    }
    topbar.appendChild(gs);

    var tools = el('div', 'sl-tools');
    var due = b(
      'sl-tool sl-due',
      'due',
      null,
      function () {
        go('tasks', { ttab: 0 });
      },
      { 'aria-label': fill(U.dueAria, { n: ctx.num(dueCount) }) }
    );
    if (!dueCount) due.setAttribute('data-clear', 'true');
    due.appendChild(ctx.icon(dueCount ? 'clock' : 'check'));
    due.appendChild(el('b', null, ctx.num(dueCount)));
    due.appendChild(el('span', 'sl-due-label', U.dueToday));
    tools.appendChild(due);

    var unread = S.unread.filter(Boolean).length;
    var bellWrap = el('div', 'sl-tool-wrap');
    bellWrap.setAttribute('data-pop', 'alerts');
    var bell = ib(
      'sl-tool',
      'pop-alerts',
      'bell',
      U.alerts,
      function () {
        ctx.set({ pop: S.pop === 'alerts' ? null : 'alerts', enter: 'pop' });
      },
      { 'aria-expanded': String(S.pop === 'alerts'), 'aria-haspopup': 'true' }
    );
    if (unread) {
      var dot = el('span', 'sl-badge', ctx.num(unread));
      dot.setAttribute('aria-hidden', 'true');
      bell.appendChild(dot);
    }
    bellWrap.appendChild(bell);
    if (S.pop === 'alerts') {
      var ap = el('div', 'sl-pop');
      if (enter === 'pop') ap.classList.add('sl-in');
      ap.setAttribute('role', 'dialog');
      ap.setAttribute('aria-label', U.alerts);
      var aph = el('div', 'sl-pop-head');
      aph.appendChild(el('strong', null, U.alerts));
      if (unread)
        aph.appendChild(
          b(null, 'mark-read', U.markRead, function () {
            ctx.set({ unread: [false, false, false, false], focus: 'pop-alerts' });
          })
        );
      ap.appendChild(aph);
      T.alerts.forEach(function (a, i) {
        var item = b('sl-pop-item', 'alert-' + i, null, function () {
          var read = S.unread.slice();
          read[i] = false;
          if (i === 2) go('tasks', { ttab: 0, unread: read });
          else openPanel({ deal: [208, 218, 0, 206][i], unread: read }, 'pop-alerts');
        });
        if (!S.unread[i]) item.setAttribute('data-read', 'true');
        item.appendChild(el('span', 'sl-unread'));
        var tx = el('span');
        tx.appendChild(el('span', null, a[0]));
        tx.appendChild(el('small', null, a[1]));
        item.appendChild(tx);
        ap.appendChild(item);
      });
      bellWrap.appendChild(ap);
    }
    tools.appendChild(bellWrap);

    var meWrap = el('div', 'sl-tool-wrap');
    meWrap.setAttribute('data-pop', 'me');
    var meBtn = b(
      'sl-tool sl-me',
      'pop-me',
      null,
      function () {
        ctx.set({ pop: S.pop === 'me' ? null : 'me', enter: 'pop' });
      },
      { 'aria-label': U.account, 'aria-expanded': String(S.pop === 'me'), 'aria-haspopup': 'true' }
    );
    meBtn.appendChild(avatar(T.me[2], 1));
    meWrap.appendChild(meBtn);
    if (S.pop === 'me') {
      var mp = el('div', 'sl-pop');
      if (enter === 'pop') mp.classList.add('sl-in');
      mp.setAttribute('role', 'menu');
      mp.setAttribute('aria-label', U.account);
      var who = el('div', 'sl-pop-who');
      who.appendChild(avatar(T.me[2], 1, 'lg'));
      var whoT = el('span');
      whoT.appendChild(el('strong', null, T.me[0]));
      whoT.appendChild(el('small', null, T.me[1]));
      var mail = el('small');
      mail.appendChild(bdi(T.me[3]));
      whoT.appendChild(mail);
      who.appendChild(whoT);
      mp.appendChild(who);
      mp.appendChild(el('hr'));
      [
        [
          'user',
          function () {
            say({ pop: null, focus: 'pop-me' }, 'profile');
          }
        ],
        [
          'settings',
          function () {
            openDialog({ dialog: 'keys' }, 'modal-close', 'pop-me');
          }
        ],
        [
          'bell',
          function () {
            say({ pop: null, focus: 'pop-me' }, 'help');
          }
        ]
      ].forEach(function (m, i) {
        var it = b('sl-pop-item', 'me-' + i, null, m[1], { role: 'menuitem' });
        it.appendChild(ctx.icon(m[0]));
        it.appendChild(el('span', null, T.account[i]));
        mp.appendChild(it);
      });
      mp.appendChild(el('hr'));
      var signOut = b(
        'sl-pop-item',
        'me-out',
        null,
        function () {
          ctx.set({ out: true, pop: null, deal: null, person: null, company: null, dialog: null, focus: 'sign-in' });
          ctx.reveal(0);
        },
        { role: 'menuitem', 'data-tone': 'danger' }
      );
      signOut.appendChild(ctx.icon('arrow'));
      signOut.appendChild(el('span', null, T.account[3]));
      mp.appendChild(signOut);
      meWrap.appendChild(mp);
    }
    tools.appendChild(meWrap);
    topbar.appendChild(tools);
    body.appendChild(topbar);

    /* ---------- the pages ---------- */

    var main = el('main', 'sl-main');
    if (fx) main.setAttribute('data-fx', 'true');
    var headNode = null;
    function head(title, lead, actions, tabsNode) {
      var h = el('div', 'sl-head');
      h.setAttribute('data-tabs', String(!!tabsNode));
      var top = el('div', 'sl-head-top');
      var t = el('div', 'sl-head-title');
      t.appendChild(el('h2', null, title));
      if (lead) t.appendChild(typeof lead === 'string' ? el('p', null, lead) : hold('p', null, lead));
      top.appendChild(t);
      if (actions) top.appendChild(actions);
      h.appendChild(top);
      if (tabsNode) h.appendChild(tabsNode);
      headNode = h;
    }

    /* A change that is not a percent (points of a rate, days of the cycle), marked as the chart style marks changes:
       the arrow and the status color, or a sign; the words a screen reader says (ctx.deltaText). */
    function unitDelta(d, text, inverse) {
      var m = ctx.deltaText(d > 0 ? 1 : d < 0 ? -1 : 0);
      var node = el('span', 'hw-kpi-delta');
      var tone = m.dir === 'flat' ? null : (m.dir === 'up') !== !!inverse ? 'up' : 'down';
      if (m.colored && tone) node.className += ' hw-kpi-delta--' + tone;
      if (m.arrow) {
        var a = el('span', 'hw-delta-arrow', m.arrow);
        a.setAttribute('aria-hidden', 'true');
        node.appendChild(a);
      }
      var shown = el('span', null, (m.arrow || m.dir === 'flat' ? '' : d > 0 ? '+' : '-') + text);
      shown.setAttribute('aria-hidden', 'true');
      node.appendChild(shown);
      node.appendChild(el('span', 'hw-sr', m.label.slice(0, m.label.lastIndexOf(' ')) + ' ' + text));
      return node;
    }
    function gauge(share, pace) {
      var O = T.overview;
      var box = el('div', 'sl-gauge');
      var s = svg('svg', { viewBox: '0 0 220 124', 'aria-hidden': 'true', focusable: 'false' });
      var path = 'M 22 110 A 88 88 0 0 1 198 110';
      s.appendChild(svg('path', { d: path, class: 'sl-arc-track', pathLength: '100' }));
      var p = Math.max(0, Math.min(1, share));
      var arc = svg('path', {
        d: path,
        class: 'sl-arc',
        pathLength: '100',
        'stroke-dasharray': (p * 100).toFixed(2) + ' 100'
      });
      if (share >= 1) arc.setAttribute('data-tone', 'success');
      s.appendChild(arc);
      // Where the team should be by today, if the quarter went evenly.
      var a = Math.PI * (1 - pace);
      s.appendChild(
        svg('line', {
          x1: (110 + 72 * Math.cos(a)).toFixed(1),
          y1: (110 - 72 * Math.sin(a)).toFixed(1),
          x2: (110 + 104 * Math.cos(a)).toFixed(1),
          y2: (110 - 104 * Math.sin(a)).toFixed(1),
          class: 'sl-pace'
        })
      );
      box.appendChild(s);
      var mid = el('div', 'sl-gauge-mid');
      mid.appendChild(counted(el('strong'), share, pct));
      mid.appendChild(el('small', null, O.gauge[1]));
      box.appendChild(mid);
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', O.gauge[0] + ': ' + pct(share) + ' · ' + O.gauge[4] + ': ' + pct(pace));
      return box;
    }

    function overview() {
      var O = T.overview;
      var st = stats(S.team);
      var acts = el('div', 'sl-head-actions');
      var ex = b('sl-alt', 'export', S.exporting ? U.exporting : U.export, function () {
        if (S.exporting) return;
        ctx.set({ exporting: true });
        ctx.later(900, function (s) {
          s.exporting = false;
          s.toastN += 1;
          s.toast = { k: 'exported', deal: null, stage: null, p: null, id: s.toastN, undo: false };
          s.undo = null;
          var id = s.toastN;
          ctx.later(4500, function (s2) {
            if (s2.toast && s2.toast.id === id) s2.toast = null;
          });
        });
      });
      if (S.exporting) ex.setAttribute('aria-busy', 'true');
      acts.appendChild(ex);
      acts.appendChild(
        primary(T.pipeline.add, 'ov-new', function () {
          openNew(0, 'ov-new');
        })
      );
      head(
        O.title,
        fill(O.lead, {
          y: ctx.num(2026, { useGrouping: false }),
          d: plural(T.plural.days, QUARTER[1] - QUARTER[0])
        }),
        acts,
        tabs(
          T.teams,
          S.team,
          'team-',
          function (i, focusK) {
            ctx.set({ team: i, loading: true, fx: null, focus: focusK || null });
            ctx.later(420, function (s) {
              s.loading = false;
            });
          },
          null,
          O.teamsLabel
        )
      );
      if (S.loading) main.setAttribute('aria-busy', 'true');

      // The five numbers: the identity's number cards (ctx.kpi).
      var kp = el('section', 'hw-kpis');
      kp.setAttribute('aria-label', O.title);
      var team = S.team;
      var items = [
        [st.pipeline, compact, ctx.rich(O.subs[0], { v: short(st.weighted) }), DELTA[team][0], 'pct', 1, true],
        [st.won, compact, plural(T.plural.deals, st.wonN), DELTA[team][1], 'pct', 1, true],
        [st.rate, pct, O.subs[2], DELTA[team][2], 'pts', 1],
        [st.avg, compact, O.subs[3], DELTA[team][3], 'pct', 1, true],
        [
          CYCLE[team],
          function (n) {
            return plural(T.plural.days, Math.round(n));
          },
          O.subs[4],
          CYCLE_D[team],
          'days',
          -1
        ]
      ];
      items.forEach(function (k, n) {
        var v;
        if (S.loading) v = skel();
        else if (k[6]) {
          // An amount counts up in its number; the identity's unit stands beside it (smaller, .hw-kpi-value .hw-money).
          v = ctx.money(k[0], compactOpts(k[0]));
          counted(v.querySelector('.hw-money-n'), k[0], k[1]);
        } else v = counted(el('span'), k[0], k[1]);
        var d = k[3];
        var card = ctx.kpi(O.kpis[n], v, k[4] === 'pct' ? Math.round(d * 100) : null, {
          spark: SPARKS[n].map(function (x, j) {
            return x + ((j * (team + 1)) % 3) * 0.6;
          }),
          inverse: k[5] < 0
        });
        var kSub = el('span', 'sl-kpi-sub');
        kSub.appendChild(typeof k[2] === 'string' ? document.createTextNode(k[2]) : k[2]);
        var delta = card.querySelector('.hw-kpi-delta');
        if (!delta) {
          delta = unitDelta(
            d,
            k[4] === 'pts'
              ? plural(T.plural.points, Math.round(Math.abs(d) * 100))
              : plural(T.plural.days, Math.abs(d)),
            k[5] < 0
          );
          card.insertBefore(delta, card.querySelector('.hw-kpi-spark'));
        }
        delta.appendChild(el('small', null, U.vsLast));
        delta.appendChild(S.loading ? skel('0.8em') : kSub);
        kp.appendChild(card);
      });
      main.appendChild(kp);

      // The quota and the months.
      var row1 = el('div', 'sl-grid2');
      var gp = panel(O.gauge[0], el('span', 'sl-muted', T.teams[team]));
      var share = st.won / st.quota;
      var pace = QUARTER[0] / QUARTER[1];
      var weeks = (QUARTER[1] - QUARTER[0]) / 7;
      if (S.loading) gp.appendChild(skel('9rem'));
      else gp.appendChild(gauge(share, pace));
      var facts = el('dl', 'sl-facts');
      [
        [O.gauge[2], short(st.won)],
        [O.gauge[3], short(st.quota)],
        [O.gauge[4], pct(pace)],
        [O.gauge[5], short(Math.max(0, st.quota - st.won) / weeks)]
      ].forEach(function (f) {
        var dv = el('div');
        dv.appendChild(el('dt', null, f[0]));
        dv.appendChild(typeof f[1] === 'string' ? el('dd', null, f[1]) : hold('dd', null, f[1]));
        facts.appendChild(dv);
      });
      gp.appendChild(facts);
      if (share >= 1) gp.appendChild(el('p', 'sl-cheer', O.gauge[6]));
      row1.appendChild(gp);

      var R = O.revenue;
      var legend = el('div', 'sl-legend');
      [
        [R[1], false],
        [R[2], true]
      ].forEach(function (l) {
        var s = el('span');
        var key = el('span', 'sl-key');
        if (l[1]) key.setAttribute('data-line', 'true');
        s.appendChild(key);
        s.appendChild(el('span', null, l[0]));
        // Direct labels: the target's amount stands in the legend (the line's own label would meet the bars').
        if (l[1] && ctx.chart.style.labels === 'direct' && !S.loading)
          s.appendChild(el('b', null, compact(stats(S.team).quota / 3)));
        legend.appendChild(s);
      });
      var rp = panel(R[0], legend);
      if (S.loading) rp.appendChild(skel('12rem'));
      else {
        var target = st.quota / 3;
        var topV = niceTop(Math.max(Math.max.apply(null, st.months), target) * 1.08);
        var rev = el('div', 'sl-rev');
        var axis = el('div', 'sl-axis');
        axis.setAttribute('aria-hidden', 'true');
        [topV, topV / 2, 0].forEach(function (v) {
          axis.appendChild(el('span', null, ctx.compact(v, { notation: 'compact', maximumFractionDigits: 1 })));
        });
        rev.appendChild(axis);
        var plot = el('div', 'sl-plot');
        st.months.forEach(function (v, i) {
          var name = T.months[CHART_MONTHS[i]];
          var col = b('sl-mcol', 'rev-' + i, null, null, {
            'aria-label': name + ': ' + moneyText(v) + ' (' + pct(v / target) + ' ' + R[4] + ')'
          });
          var bar = el('span', 'sl-bar');
          bar.style.blockSize = ((v / topV) * 100).toFixed(1) + '%';
          if (v >= target) bar.setAttribute('data-hit', 'true');
          if (ctx.chart.style.labels === 'direct') {
            var val = el('b', 'sl-val', compact(v));
            val.setAttribute('aria-hidden', 'true');
            bar.appendChild(val);
          }
          col.appendChild(bar);
          var tip = el('span', 'sl-tip', name + ' · ');
          tip.appendChild(short(v));
          tip.appendChild(document.createTextNode(' · ' + pct(v / target)));
          tip.setAttribute('aria-hidden', 'true');
          col.appendChild(tip);
          plot.appendChild(col);
        });
        var tl = el('span', 'sl-target');
        tl.setAttribute('aria-hidden', 'true');
        tl.style.insetBlockEnd = ((target / topV) * 100).toFixed(1) + '%';
        var tlText = el('span', null, R[3] + ' ');
        tlText.appendChild(short(target));
        tl.appendChild(tlText);
        plot.appendChild(tl);
        rev.appendChild(plot);
        var names = el('div', 'sl-months');
        names.setAttribute('aria-hidden', 'true');
        CHART_MONTHS.forEach(function (m) {
          names.appendChild(el('span', null, T.months[m]));
        });
        rev.appendChild(names);
        rp.appendChild(rev);
      }
      row1.appendChild(rp);
      main.appendChild(row1);

      // The funnel and the sources.
      var row2 = el('div', 'sl-grid2');
      row2.setAttribute('data-even', 'true');
      var F = O.funnel;
      var fun = st.funnel;
      var fp = panel(F[0], el('span', 'sl-muted', fill(F[1], { p: pct(fun[4] / fun[0]) })));
      if (S.loading) fp.appendChild(skel('11rem'));
      else {
        var fl = el('ol', 'sl-funnel');
        fun.forEach(function (n, i) {
          var li = el('li');
          li.appendChild(el('span', null, T.funnel[i]));
          var track = el('span', 'sl-ftrack');
          var bar = el('span', 'sl-fbar', ctx.num(n));
          bar.setAttribute('data-step', String(i));
          bar.style.inlineSize = Math.max(16, (n / fun[0]) * 100).toFixed(1) + '%';
          track.appendChild(bar);
          li.appendChild(track);
          var conv = el('span', 'sl-conv');
          if (i) conv.appendChild(el('span', null, fill(F[2], { p: pct(n / fun[i - 1]) })));
          li.appendChild(conv);
          fl.appendChild(li);
        });
        fp.appendChild(fl);
      }
      row2.appendChild(fp);
      var src = st.sources;
      var total = sum(src, function (x) {
        return x;
      });
      var sp = panel(O.sources[0], el('span', 'sl-muted', fill(O.sources[1], { n: ctx.num(total) })));
      if (S.loading) sp.appendChild(skel('11rem'));
      else {
        var sl = el('ul', 'sl-sources');
        var top = Math.max.apply(null, src);
        src
          .map(function (n, i) {
            return i;
          })
          .sort(function (x, y) {
            return src[y] - src[x];
          })
          .forEach(function (i) {
            var li = el('li');
            var line = el('div', 'sl-line');
            line.appendChild(el('span', null, T.sources[i]));
            var nb = el('b', null, ctx.num(src[i]) + ' ');
            nb.appendChild(el('small', null, '(' + pct(src[i] / total) + ')'));
            line.appendChild(nb);
            li.appendChild(line);
            li.appendChild(meter(src[i] / top, i));
            sl.appendChild(li);
          });
        sp.appendChild(sl);
      }
      row2.appendChild(sp);
      main.appendChild(row2);

      // The leaderboard.
      var L = O.leaders;
      var lp = panel(L[0], el('span', 'sl-muted', L[1]));
      if (S.loading) lp.appendChild(skel('10rem'));
      else {
        var ol = el('ol', 'sl-leaders');
        st.reps
          .slice()
          .sort(function (x, y) {
            return y.won / y.quota - x.won / x.quota;
          })
          .forEach(function (r, n) {
            var li = el('li');
            li.appendChild(el('span', 'sl-rank', ctx.num(n + 1)));
            li.appendChild(avatar(T.reps[r.i][1], r.i));
            var mid = el('div', 'sl-leader');
            var nm = el('div', 'sl-leader-name');
            nm.appendChild(
              b(
                null,
                'leader-' + r.i,
                T.reps[r.i][0],
                function () {
                  go('pipeline', { owner: r.i, view: 0, band: 0, pq: '' });
                },
                { 'aria-label': fill(L[2], { name: T.reps[r.i][0] }) }
              )
            );
            nm.appendChild(el('small', null, T.teams[REPS[r.i][0]] + ' · ' + plural(T.plural.deals, r.n)));
            mid.appendChild(nm);
            var m = meter(r.won / r.quota);
            if (r.won >= r.quota) m.setAttribute('data-done', 'true');
            mid.appendChild(m);
            li.appendChild(mid);
            var nums = el('div', 'sl-leader-nums');
            nums.appendChild(hold('strong', null, short(r.won)));
            nums.appendChild(el('small', null, fill(L[3], { p: pct(r.won / r.quota) })));
            li.appendChild(nums);
            ol.appendChild(li);
          });
        lp.appendChild(ol);
      }
      main.appendChild(lp);
    }

    function pipelinePage() {
      var P = T.pipeline;
      var q = norm(S.pq);
      var band = BANDS[S.band];
      var shown = deals.filter(function (d) {
        return (
          (S.owner < 0 || d.owner === S.owner) &&
          d.value >= band[0] &&
          d.value < band[1] &&
          (!q || norm(d.name + ' ' + d.offer + ' ' + contactName(d)).indexOf(q) !== -1)
        );
      });
      var open = shown.filter(isOpen);
      var acts = el('div', 'sl-head-actions');
      acts.appendChild(
        primary(P.add, 'new-deal', function () {
          openNew(0, 'new-deal');
        })
      );
      head(
        P.title,
        ctx.rich(P.lead, {
          deals: plural(T.plural.deals, open.length),
          v: short(
            sum(open, function (d) {
              return d.value;
            })
          ),
          w: short(
            sum(open, function (d) {
              return d.value * PROB[d.stage];
            })
          )
        }),
        acts,
        tabs(
          P.views,
          S.view,
          'view-',
          function (i, focusK) {
            ctx.set({ view: i, menu: null, focus: focusK || null });
          },
          null,
          P.viewsLabel
        )
      );

      var bar = el('div', 'sl-toolbar');
      var find = el('label', 'sl-find');
      find.appendChild(ctx.icon('search'));
      var fi = el('input');
      fi.type = 'search';
      fi.value = S.pq;
      fi.placeholder = P.search;
      fi.setAttribute('aria-label', P.search);
      fi.setAttribute('data-k', 'pq');
      keyed.pq = fi;
      fi.addEventListener('input', function () {
        ctx.set({ pq: fi.value, menu: null });
      });
      find.appendChild(fi);
      bar.appendChild(find);
      var os = select(
        'owner',
        [P.owners].concat(
          T.reps.map(function (r) {
            return r[0];
          })
        ),
        S.owner + 1,
        function (v) {
          ctx.set({ owner: v - 1, menu: null });
        },
        'sl-select'
      );
      os.setAttribute('aria-label', P.owner);
      bar.appendChild(os);
      var vs = select(
        'band',
        P.bands.map(function (s) {
          return fill(s, { a: shortText(50000), b: shortText(150000) });
        }),
        S.band,
        function (v) {
          ctx.set({ band: v, menu: null });
        },
        'sl-select'
      );
      vs.setAttribute('aria-label', P.value);
      bar.appendChild(vs);
      if (S.owner >= 0 || S.band || S.pq)
        bar.appendChild(
          b('sl-link', 'clear-filters', P.clear, function () {
            ctx.set({ owner: -1, band: 0, pq: '', focus: 'pq' });
          })
        );
      if (S.view === 0) bar.appendChild(el('p', 'sl-hint', P.hint));
      main.appendChild(bar);
      if (S.view === 0) boardView(shown);
      else listView(shown);
    }

    function card(d) {
      var P = T.pipeline;
      var li = el('li', 'sl-card');
      li.setAttribute('data-deal', String(d.id));
      if (landed === d.id) li.classList.add('sl-landed');
      var top = el('div', 'sl-card-top');
      top.appendChild(
        b('sl-card-open', 'open-' + d.id, d.name, function () {
          if (dragEnd) return;
          openDeal(d.id, 'open-' + d.id);
        })
      );
      top.appendChild(
        ib(
          'sl-move',
          'move-' + d.id,
          'chevron',
          fill(P.moveTo, { name: d.name }),
          function () {
            if (S.menu === d.id) ctx.set({ menu: null, focus: 'move-' + d.id });
            else ctx.set({ menu: d.id, pop: null, enter: 'menu', focus: 'mv-' + d.id + '-' + d.stage });
          },
          { 'aria-haspopup': 'menu', 'aria-expanded': String(S.menu === d.id) }
        )
      );
      li.appendChild(top);
      li.appendChild(el('span', 'sl-card-offer', d.offer));
      var val = el('div', 'sl-card-value');
      val.appendChild(hold('strong', null, money(d.value)));
      if (isOpen(d)) val.appendChild(el('small', null, fill(P.likely, { p: pct(PROB[d.stage]) })));
      li.appendChild(val);
      var foot = el('div', 'sl-card-foot');
      foot.appendChild(avatar(T.reps[d.owner][1], d.owner, 'sm'));
      if (d.stage === 'won') {
        foot.appendChild(el('span', 'sl-when', dateText(S.wonOn[d.id] != null ? 0 : d.close)));
        foot.appendChild(chip('success', T.stages.won, 'check'));
      } else if (d.stage === 'lost') {
        foot.appendChild(el('span', 'sl-when', dateText(Math.min(0, d.close))));
        if (d.reason >= 0) foot.appendChild(chip('danger', T.reasons[d.reason]));
      } else {
        foot.appendChild(el('span', 'sl-when', fill(P.closes, { d: dateText(d.close) })));
        if (d.next && d.next.due <= 0) foot.appendChild(chip(dueTone(d.next.due), dueText(d.next.due), 'clock'));
      }
      li.appendChild(foot);
      if (S.menu === d.id) {
        li.setAttribute('data-menu', 'true');
        li.appendChild(moveMenu(d));
      }
      li.addEventListener('pointerdown', function (e) {
        dragStart(e, li, d);
      });
      return li;
    }

    // The keyboard's and touch's way to move a card: its «move to» menu.
    function moveMenu(d) {
      var P = T.pipeline;
      var m = el('div', 'sl-menu');
      if (enter === 'menu') m.classList.add('sl-in');
      m.setAttribute('role', 'menu');
      m.setAttribute('aria-label', fill(P.moveTo, { name: d.name }));
      var hd = el('div', 'sl-menu-head', P.moveHead);
      hd.setAttribute('aria-hidden', 'true');
      m.appendChild(hd);
      STAGES.forEach(function (s) {
        var it = b(
          'sl-menu-item',
          'mv-' + d.id + '-' + s,
          null,
          function () {
            if (s === d.stage) ctx.set({ menu: null, focus: 'move-' + d.id });
            else moveDeal(d.id, s, firstIn(s), 'move-' + d.id);
          },
          { role: 'menuitemradio', 'aria-checked': String(s === d.stage) }
        );
        var dt = el('span', 'sl-dot');
        dt.setAttribute('data-tone', TONE[s]);
        it.appendChild(dt);
        it.appendChild(el('span', null, T.stages[s]));
        if (s === d.stage) it.appendChild(ctx.icon('check'));
        m.appendChild(it);
      });
      m.appendChild(el('hr'));
      var op = b(
        'sl-menu-item',
        'mv-' + d.id + '-open',
        null,
        function () {
          openDeal(d.id, 'move-' + d.id);
        },
        { role: 'menuitem' }
      );
      op.appendChild(ctx.icon('arrow'));
      op.appendChild(el('span', null, P.openDeal));
      m.appendChild(op);
      m.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(m.querySelectorAll('[role^="menuitem"]'));
        var i = items.indexOf(m.getRootNode().activeElement);
        var to = null;
        if (e.key === 'ArrowDown') to = (i + 1) % items.length;
        else if (e.key === 'ArrowUp') to = (i - 1 + items.length) % items.length;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = items.length - 1;
        else if (e.key === 'Tab') {
          e.preventDefault();
          ctx.set({ menu: null, focus: 'move-' + d.id });
          return;
        }
        if (to == null) return;
        e.preventDefault();
        items[to].focus();
      });
      return m;
    }

    function boardView(shown) {
      var P = T.pipeline;
      var pane = el('div', 'sl-board');
      pane.setAttribute('data-hscroll', 'true');
      pane.setAttribute('role', 'region');
      pane.setAttribute('aria-label', P.board);
      // Where the board stands sideways is kept (the engine keeps only scrolls up and down), also at the moment of a
      // click or a key in it, before what it does draws the scene again.
      var keepX = function () {
        ctx.keep({ boardX: pane.scrollLeft });
      };
      pane.addEventListener('scroll', keepX);
      pane.addEventListener('click', keepX, true);
      pane.addEventListener('keydown', keepX, true);
      var menuNode = null;
      var partyNode = null;
      STAGES.forEach(function (stage) {
        var list = shown.filter(function (d) {
          return d.stage === stage;
        });
        var col = el('section', 'sl-col');
        col.setAttribute('data-stage', stage);
        col.setAttribute('data-tone', TONE[stage]);
        col.setAttribute('aria-labelledby', 'sl-col-' + stage);
        var hd = el('div', 'sl-col-head');
        var row = el('div', 'sl-col-row');
        var h = el('h3');
        h.id = 'sl-col-' + stage;
        var dt = el('span', 'sl-dot');
        dt.setAttribute('data-tone', TONE[stage]);
        h.appendChild(dt);
        h.appendChild(el('span', null, T.stages[stage]));
        row.appendChild(h);
        var cnt = el('span', 'sl-count', ctx.num(list.length));
        cnt.setAttribute('title', plural(T.plural.deals, list.length));
        row.appendChild(cnt);
        if (OPEN.indexOf(stage) !== -1)
          row.appendChild(
            ib('sl-col-add', 'add-' + stage, 'plus', fill(P.addTo, { stage: T.stages[stage] }), function () {
              openNew(OPEN.indexOf(stage), 'add-' + stage);
            })
          );
        hd.appendChild(row);
        var sub = el('div', 'sl-col-sub');
        sub.appendChild(
          hold(
            'strong',
            'sl-col-total',
            money(
              sum(list, function (d) {
                return d.value;
              })
            )
          )
        );
        if (OPEN.indexOf(stage) !== -1) sub.appendChild(el('small', null, fill(P.likely, { p: pct(PROB[stage]) })));
        var plus = el('span', 'sl-col-plus');
        plus.setAttribute('aria-hidden', 'true');
        sub.appendChild(plus);
        hd.appendChild(sub);
        col.appendChild(hd);
        var ul = el('ul', 'sl-cards');
        list.forEach(function (d) {
          var c = card(d);
          ul.appendChild(c);
          if (S.menu === d.id) menuNode = c.querySelector('.sl-menu');
          if (party && party.id === d.id && party.at === 'board') partyNode = c;
        });
        if (!list.length) ul.appendChild(el('li', 'sl-col-empty', P.dropHere));
        col.appendChild(ul);
        pane.appendChild(col);
      });
      main.appendChild(pane);
      afters.push(function () {
        pane.scrollLeft = S.boardX || 0;
        // A card moved by its menu (or undone) to a stage out of sight: the board scrolls to it.
        var col = boardTo ? pane.querySelector('[data-stage="' + boardTo + '"]') : null;
        if (col) {
          var pr = pane.getBoundingClientRect();
          var cr = col.getBoundingClientRect();
          if (cr.left < pr.left) pane.scrollLeft -= pr.left - cr.left + 8;
          else if (cr.right > pr.right) pane.scrollLeft += cr.right - pr.right + 8;
          ctx.keep({ boardX: pane.scrollLeft });
        }
        // An open menu that would run past the board's bottom opens upward when there is room.
        if (menuNode) {
          var mr = menuNode.getBoundingClientRect();
          var br = pane.getBoundingClientRect();
          var host = menuNode.parentNode.getBoundingClientRect();
          if (mr.bottom > br.bottom - 2 && host.top - br.top > mr.height) menuNode.setAttribute('data-up', 'true');
        }
        if (partyNode) burst(partyNode);
      });
    }

    function listView(shown) {
      var P = T.pipeline;
      if (!shown.length) {
        var empty = el('div', 'sl-panel sl-empty');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('p', null, P.none));
        empty.appendChild(
          b('sl-alt', 'clear-empty', P.clear, function () {
            ctx.set({ owner: -1, band: 0, pq: '', focus: 'pq' });
          })
        );
        main.appendChild(empty);
        return;
      }
      var rows = shown.slice();
      if (S.sort)
        rows.sort(function (x, y) {
          return (x[S.sort] - y[S.sort]) * S.dir;
        });
      var wrap = el('div', 'sl-panel sl-table-wrap');
      var table = el('table', 'sl-table');
      var thead = el('thead');
      var hr = el('tr');
      [
        [null, null],
        [null, null],
        ['value', null],
        [null, 'owner'],
        ['close', 'close'],
        [null, 'next']
      ].forEach(function (c, i) {
        var th = el('th');
        if (c[1]) th.setAttribute('data-col', c[1]);
        if (!c[0]) th.textContent = P.head[i];
        else {
          if (S.sort === c[0]) th.setAttribute('aria-sort', S.dir > 0 ? 'ascending' : 'descending');
          var sb = b(
            null,
            'sort-' + c[0],
            null,
            function () {
              ctx.set({ sort: c[0], dir: S.sort === c[0] ? -S.dir : 1 });
            },
            { 'aria-label': fill(P.sortBy, { name: P.head[i] }) }
          );
          sb.appendChild(el('span', null, P.head[i]));
          sb.appendChild(ctx.icon('chevron'));
          th.appendChild(sb);
        }
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody');
      rows.forEach(function (d) {
        var tr = el('tr');
        tr.setAttribute('data-row', String(d.id));
        tr.addEventListener('click', function (e) {
          if (e.target.closest('.sl-open')) return;
          openDeal(d.id, 'row-' + d.id);
        });
        var c0 = el('td');
        var cell = el('div', 'sl-cell');
        cell.appendChild(logo(d.company));
        var ct = el('span');
        ct.appendChild(
          b('sl-open', 'row-' + d.id, d.name, function () {
            openDeal(d.id, 'row-' + d.id);
          })
        );
        ct.appendChild(el('small', null, d.offer));
        cell.appendChild(ct);
        c0.appendChild(cell);
        tr.appendChild(c0);
        var c1 = el('td');
        c1.appendChild(stagePill(d.stage));
        tr.appendChild(c1);
        tr.appendChild(hold('td', 'sl-num', money(d.value)));
        var c3 = el('td');
        c3.setAttribute('data-col', 'owner');
        var oc = el('div', 'sl-cell');
        oc.appendChild(avatar(T.reps[d.owner][1], d.owner, 'sm'));
        oc.appendChild(el('span', null, T.reps[d.owner][0]));
        c3.appendChild(oc);
        tr.appendChild(c3);
        var c4 = el('td', 'sl-num', dateText(d.close));
        c4.setAttribute('data-col', 'close');
        tr.appendChild(c4);
        var c5 = el('td');
        c5.setAttribute('data-col', 'next');
        if (d.next && isOpen(d)) {
          var nx = el('div', 'sl-cell');
          nx.appendChild(el('span', null, nextText(d.next)));
          nx.appendChild(chip(dueTone(d.next.due), dueText(d.next.due)));
          c5.appendChild(nx);
        } else c5.textContent = '—';
        tr.appendChild(c5);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      var tfoot = el('tfoot');
      var fr = el('tr');
      var f0 = el('td', null, fill(P.total, { deals: plural(T.plural.deals, rows.length) }));
      f0.setAttribute('colspan', '2');
      fr.appendChild(f0);
      fr.appendChild(
        hold(
          'td',
          'sl-num',
          money(
            sum(rows, function (d) {
              return d.value;
            })
          )
        )
      );
      ['owner', 'close', 'next'].forEach(function (c) {
        var td = el('td');
        td.setAttribute('data-col', c);
        fr.appendChild(td);
      });
      tfoot.appendChild(fr);
      table.appendChild(tfoot);
      wrap.appendChild(table);
      main.appendChild(wrap);
    }

    function contactsPage() {
      var C = T.contacts;
      head(
        C.title,
        C.lead,
        null,
        tabs(
          C.tabs,
          S.ctab,
          'ctab-',
          function (i, focusK) {
            ctx.set({ ctab: i, focus: focusK || null });
          },
          [T.people.length, T.companies.length]
        )
      );
      var bar = el('div', 'sl-toolbar');
      var find = el('label', 'sl-find');
      find.appendChild(ctx.icon('search'));
      var fi = el('input');
      fi.type = 'search';
      fi.value = S.cq;
      fi.placeholder = C.search;
      fi.setAttribute('aria-label', C.search);
      fi.setAttribute('data-k', 'cq');
      keyed.cq = fi;
      fi.addEventListener('input', function () {
        ctx.set({ cq: fi.value });
      });
      find.appendChild(fi);
      bar.appendChild(find);
      main.appendChild(bar);
      var q = norm(S.cq);
      var wrap = el('div', 'sl-panel sl-table-wrap');
      var table = el('table', 'sl-table');
      var thead = el('thead');
      var hr = el('tr');
      var tbody = el('tbody');
      var count = 0;
      if (S.ctab === 0) {
        C.people.forEach(function (h, i) {
          var th = el('th', null, h);
          var col = [null, null, 'mail', 'phone', 'owner', 'last'][i];
          if (col) th.setAttribute('data-col', col);
          hr.appendChild(th);
        });
        T.people.forEach(function (p, i) {
          var info = PEOPLE[i];
          var co = T.companies[info[0]];
          if (q && norm(p[0] + ' ' + p[2] + ' ' + co[0]).indexOf(q) === -1) return;
          count++;
          var tr = el('tr');
          tr.setAttribute('data-row', String(i));
          tr.addEventListener('click', function (e) {
            if (e.target.closest('.sl-open')) return;
            openPanel({ person: i }, 'person-' + i);
          });
          var c0 = el('td');
          var cell = el('div', 'sl-cell');
          cell.appendChild(avatar(p[1], i));
          var ct = el('span');
          ct.appendChild(
            b('sl-open', 'person-' + i, p[0], function () {
              openPanel({ person: i }, 'person-' + i);
            })
          );
          ct.appendChild(el('small', null, p[2]));
          cell.appendChild(ct);
          c0.appendChild(cell);
          tr.appendChild(c0);
          tr.appendChild(el('td', null, co[0]));
          var m = el('td');
          m.setAttribute('data-col', 'mail');
          m.appendChild(bdi(info[1] + '@' + COMPANIES[info[0]][2] + '.example.com'));
          tr.appendChild(m);
          var ph = el('td', 'sl-num');
          ph.setAttribute('data-col', 'phone');
          ph.appendChild(ctx.tel(info[2]));
          tr.appendChild(ph);
          var ow = el('td');
          ow.setAttribute('data-col', 'owner');
          var owner = COMPANIES[info[0]][1];
          var oc2 = el('div', 'sl-cell');
          oc2.appendChild(avatar(T.reps[owner][1], owner, 'sm'));
          oc2.appendChild(el('span', null, T.reps[owner][0]));
          ow.appendChild(oc2);
          tr.appendChild(ow);
          var la = el('td', null, plural(T.plural.ago, info[3]));
          la.setAttribute('data-col', 'last');
          tr.appendChild(la);
          tbody.appendChild(tr);
        });
      } else {
        C.firms.forEach(function (h, i) {
          var th = el('th', null, h);
          var col = [null, 'city', 'people', 'count', null, 'owner'][i];
          if (col) th.setAttribute('data-col', col);
          hr.appendChild(th);
        });
        T.companies.forEach(function (c, i) {
          if (q && norm(c[0] + ' ' + c[2] + ' ' + c[3]).indexOf(q) === -1) return;
          count++;
          var mine = deals.filter(function (d) {
            return d.company === i && isOpen(d);
          });
          var tr = el('tr');
          tr.setAttribute('data-row', String(i));
          tr.addEventListener('click', function (e) {
            if (e.target.closest('.sl-open')) return;
            openPanel({ company: i }, 'company-' + i);
          });
          var c0 = el('td');
          var cell = el('div', 'sl-cell');
          cell.appendChild(logo(i));
          var ct = el('span');
          ct.appendChild(
            b('sl-open', 'company-' + i, c[0], function () {
              openPanel({ company: i }, 'company-' + i);
            })
          );
          ct.appendChild(el('small', null, c[2]));
          cell.appendChild(ct);
          c0.appendChild(cell);
          tr.appendChild(c0);
          var city = el('td', null, c[3]);
          city.setAttribute('data-col', 'city');
          tr.appendChild(city);
          var pc = el(
            'td',
            'sl-num',
            ctx.num(
              PEOPLE.filter(function (x) {
                return x[0] === i;
              }).length
            )
          );
          pc.setAttribute('data-col', 'people');
          tr.appendChild(pc);
          var dc = el('td', 'sl-num', ctx.num(mine.length));
          dc.setAttribute('data-col', 'count');
          tr.appendChild(dc);
          tr.appendChild(
            hold(
              'td',
              'sl-num',
              money(
                sum(mine, function (d) {
                  return d.value;
                })
              )
            )
          );
          var ow = el('td');
          ow.setAttribute('data-col', 'owner');
          var oc3 = el('div', 'sl-cell');
          oc3.appendChild(avatar(T.reps[COMPANIES[i][1]][1], COMPANIES[i][1], 'sm'));
          oc3.appendChild(el('span', null, T.reps[COMPANIES[i][1]][0]));
          ow.appendChild(oc3);
          tr.appendChild(ow);
          tbody.appendChild(tr);
        });
      }
      if (!count) {
        var empty = el('div', 'sl-panel sl-empty');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('p', null, C.none[0]));
        empty.appendChild(
          b('sl-alt', 'clear-cq', C.none[1], function () {
            ctx.set({ cq: '', focus: 'cq' });
          })
        );
        main.appendChild(empty);
        return;
      }
      thead.appendChild(hr);
      table.appendChild(thead);
      table.appendChild(tbody);
      wrap.appendChild(table);
      main.appendChild(wrap);
    }

    function tasksPage() {
      var D = T.todo;
      var today = tasks.filter(function (t) {
        return t.due <= 0;
      });
      var lists = [
        today.slice().sort(function (x, y) {
          return x.done - y.done || x.h * 60 + x.m - (y.h * 60 + y.m);
        }),
        tasks
          .filter(function (t) {
            return t.due > 0 && !t.done;
          })
          .sort(function (x, y) {
            return x.due - y.due || x.h - y.h;
          }),
        tasks.filter(function (t) {
          return t.done;
        })
      ];
      head(
        D.title,
        fill(D.lead, { d: dateText(0) }),
        null,
        tabs(
          D.tabs,
          S.ttab,
          'ttab-',
          function (i, focusK) {
            ctx.set({ ttab: i, errors: {}, focus: focusK || null });
          },
          [
            lists[0].filter(function (t) {
              return !t.done;
            }).length,
            lists[1].length,
            lists[2].length
          ]
        )
      );
      var wrap = el('section', 'sl-panel');
      if (S.ttab === 0) {
        var doneToday = today.filter(function (t) {
          return t.done;
        }).length;
        var pr = el('div', 'sl-progress');
        var line = el('div', 'sl-line');
        line.appendChild(el('strong', null, fill(D.progress, { a: ctx.num(doneToday), b: ctx.num(today.length) })));
        line.appendChild(el('b', null, pct(today.length ? doneToday / today.length : 1)));
        pr.appendChild(line);
        var m = meter(today.length ? doneToday / today.length : 1);
        m.setAttribute('data-done', 'true');
        pr.appendChild(m);
        wrap.appendChild(pr);
        var quick = el('div', 'sl-quick');
        var ti = input('task-new', S.taskDraft, function (v) {
          ctx.keep({ taskDraft: v });
        });
        ti.placeholder = D.addPh;
        var addTask = function () {
          var text = S.taskDraft.trim();
          if (!text) return ctx.set({ errors: { task: true }, focus: 'task-new' });
          var id = 500 + S.tasksAdded.length + 1;
          say(
            {
              tasksAdded: S.tasksAdded.concat([{ id: id, text: text, p: null, h: 17, m: 0 }]),
              taskDraft: '',
              errors: {},
              focus: 'task-new'
            },
            'taskAdded'
          );
        };
        ti.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            addTask();
          }
        });
        quick.appendChild(field(D.addLabel, ti, S.errors.task ? D.addErr : null));
        var addKey = b('sl-alt', 'task-add', D.add, addTask);
        addKey.style.marginBlockStart = '1.6rem';
        quick.appendChild(addKey);
        wrap.appendChild(quick);
      }
      var list = lists[S.ttab];
      if (!list.length) {
        var empty = el('div', 'sl-empty');
        empty.appendChild(ctx.icon('check'));
        empty.appendChild(el('strong', null, D.empty[0]));
        empty.appendChild(el('p', null, D.empty[1]));
        wrap.appendChild(empty);
      } else {
        var ul = el('ul', 'sl-tasks');
        list.forEach(function (t) {
          var li = el('li', 'sl-task');
          li.setAttribute('data-task', String(t.id));
          if (t.done) li.setAttribute('data-done', 'true');
          var tick = b(
            'sl-box',
            'tick-' + t.id,
            null,
            function () {
              if (t.done) ctx.set({ doneOf: put(S.doneOf, t.id, false) });
              else
                say(
                  { doneOf: put(S.doneOf, t.id, true), undo: { kind: 'task', id: t.id }, ticked: t.id },
                  'task',
                  null,
                  true
                );
            },
            { role: 'checkbox', 'aria-checked': String(t.done), 'aria-label': fill(D.mark, { t: t.text }) }
          );
          if (t.done) {
            tick.appendChild(ctx.icon('check'));
            if (S.ticked === t.id) {
              tick.classList.add('sl-in');
              if (ctx.live) ctx.keep({ ticked: null });
            }
          }
          li.appendChild(tick);
          var kind = el('span', 'sl-kind');
          kind.setAttribute('data-kind', t.kind);
          kind.setAttribute('aria-hidden', 'true');
          kind.appendChild(ctx.icon(KIND_ICON[t.kind] || 'clock'));
          li.appendChild(kind);
          var mid = el('div', 'sl-task-main');
          mid.appendChild(el('span', 'sl-task-text', t.text));
          var meta = el('div', 'sl-task-meta');
          meta.appendChild(el('span', null, D.kinds[t.kind]));
          if (t.deal != null && byId[t.deal])
            meta.appendChild(
              b('sl-task-deal', 'task-deal-' + t.id, byId[t.deal].name + ' · ' + byId[t.deal].offer, function () {
                openDeal(t.deal, 'task-deal-' + t.id);
              })
            );
          mid.appendChild(meta);
          li.appendChild(mid);
          var when = el('div', 'sl-task-meta');
          if (t.due <= 0 && !t.done && dueTone(t.due) === 'danger') when.appendChild(chip('danger', U.overdue));
          else if (t.due > 0) when.appendChild(chip(null, dueText(t.due)));
          when.appendChild(el('span', 'sl-time', time(t.h, t.m)));
          li.appendChild(when);
          ul.appendChild(li);
        });
        wrap.appendChild(ul);
      }
      main.appendChild(wrap);
    }

    if (S.page === 'pipeline') pipelinePage();
    else if (S.page === 'contacts') contactsPage();
    else if (S.page === 'tasks') tasksPage();
    else overview();
    if (headNode) body.appendChild(headNode);
    body.appendChild(main);
    app.appendChild(body);

    /* ---------- overlays ---------- */

    function veil(close) {
      var v = el('div', 'sl-veil');
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function sidePanel(title, k, sub) {
      var v = veil(closePanel);
      var p = el('aside', 'sl-side');
      if (enter === 'panel') {
        v.classList.add('sl-in');
        p.classList.add('sl-in');
      }
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-modal', 'true');
      p.setAttribute('aria-labelledby', 'sl-side-title');
      var hd = el('div', 'sl-side-bar');
      var ht = el('div');
      var h = el('h3', null, title);
      h.id = 'sl-side-title';
      ht.appendChild(h);
      if (sub) ht.appendChild(el('small', null, sub));
      hd.appendChild(ht);
      hd.appendChild(ib(null, 'panel-close', 'close', U.close, closePanel));
      p.appendChild(hd);
      var bd = el('div', 'sl-side-body');
      bd.setAttribute('data-scroll', k);
      p.appendChild(bd);
      v.appendChild(p);
      trap(p);
      ctx.layer.appendChild(v);
      return { panel: p, body: bd };
    }
    function section(box, title, extra) {
      var s = el('section', 'sl-sec');
      var hd = el('div', 'sl-sec-head');
      hd.appendChild(el('h4', 'sl-sec-title', title));
      if (extra) hd.appendChild(extra);
      s.appendChild(hd);
      box.appendChild(s);
      return s;
    }
    function modal(title, k, role) {
      var wrap = veil(closeDialog);
      wrap.classList.add('sl-modal-wrap');
      var m = el('div', 'sl-modal');
      if (enter === 'dialog') {
        wrap.classList.add('sl-in');
        m.classList.add('sl-in');
      }
      m.setAttribute('role', role || 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'sl-modal-title');
      m.setAttribute('data-scroll', k);
      var hd = el('div', 'sl-modal-head');
      var h = el('h3', null, title);
      h.id = 'sl-modal-title';
      hd.appendChild(h);
      hd.appendChild(ib(null, 'modal-close', 'close', U.close, closeDialog));
      m.appendChild(hd);
      wrap.appendChild(m);
      trap(m);
      ctx.layer.appendChild(wrap);
      return m;
    }
    function dialogKeys(box, cancelK, goKey) {
      var a = el('div', 'sl-modal-actions');
      a.appendChild(b('sl-alt', cancelK, U.cancel, closeDialog));
      a.appendChild(goKey);
      box.appendChild(a);
    }
    function logged(a) {
      if (a.k === 'note') return a.text;
      if (a.k === 'call' || a.k === 'email') return fill(T.logged[a.k], { name: personName(a.p) });
      if (a.k === 'stage') return fill(T.logged.stage, { stage: T.stages[a.s] });
      if (a.k === 'lost')
        return fill(T.logged.lost, { reason: a.r >= 0 ? T.reasons[a.r] : '' }) + (a.text ? ' — ' + a.text : '');
      if (a.k === 'next') return fill(T.logged.next, { text: a.text });
      return T.logged[a.k] || '';
    }
    function activities(d) {
      var out = (S.acts[d.id] || [])
        .map(function (a, n) {
          return { k: a.k, text: logged(a), when: U.justNow, by: U.you, n: n };
        })
        .reverse();
      if (!d.added) {
        var count = SEEDED[d.seed];
        var seeded = [];
        for (var j = 0; j < count; j++)
          seeded.push({
            k: ACT_KIND[j],
            text: fill(T.acts[j], { name: contactName(d) }),
            when: plural(T.plural.ago, (count - j) * 3 + (d.id % 3)),
            by: T.reps[d.owner][0]
          });
        out = out.concat(seeded.reverse());
      }
      return out;
    }

    if (S.drawer) {
      var dv = veil(function () {
        ctx.set({ drawer: false, focus: 'menu-key' });
      });
      var drawer = el('nav', 'sl-drawer');
      if (enter === 'drawer') {
        dv.classList.add('sl-in');
        drawer.classList.add('sl-in');
      }
      drawer.setAttribute('aria-label', T.nav);
      var dh = el('div', 'sl-drawer-head');
      var dbr = el('div');
      dbr.appendChild(mark());
      dbr.appendChild(el('span', null, ctx.brand));
      dh.appendChild(dbr);
      dh.appendChild(
        ib(null, 'drawer-close', 'close', U.close, function () {
          ctx.set({ drawer: false, focus: 'menu-key' });
        })
      );
      drawer.appendChild(dh);
      PAGES.forEach(function (p) {
        var it = b('sl-drawer-item', 'drawer-' + p, null, function () {
          go(p, { focus: 'menu-key' });
        });
        it.setAttribute('data-page', p);
        if (S.page === p) it.setAttribute('aria-current', 'page');
        it.appendChild(ctx.icon(ICONS[p]));
        it.appendChild(el('span', null, T.pages[p]));
        if (p === 'tasks' && dueCount) it.appendChild(dueBadge());
        drawer.appendChild(it);
      });
      drawer.appendChild(
        primary(T.pipeline.add, 'drawer-new', function () {
          ctx.set({ drawer: false });
          openNew(0, 'menu-key');
        })
      );
      dv.appendChild(drawer);
      trap(drawer);
      ctx.layer.appendChild(dv);
    }

    var openD = S.deal != null ? byId[S.deal] : null;
    if (openD) {
      var D = T.deal;
      var d = openD;
      var sp = sidePanel(d.name, 'deal-' + d.id, d.offer);
      var bd = sp.body;
      var partyHere = null;
      var top = el('div', 'sl-deal-top');
      var dvv = el('div', 'sl-deal-value');
      dvv.appendChild(el('small', null, D.value));
      dvv.appendChild(hold('strong', null, money(d.value)));
      top.appendChild(dvv);
      top.appendChild(stagePill(d.stage));
      bd.appendChild(top);
      var facts = el('dl', 'sl-facts');
      var ownerBox = el('dd');
      var oc = el('span', 'sl-cell');
      oc.appendChild(avatar(T.reps[d.owner][1], d.owner, 'sm'));
      oc.appendChild(el('span', null, T.reps[d.owner][0]));
      ownerBox.appendChild(oc);
      [
        [D.likely, el('dd', null, pct(PROB[d.stage]))],
        [D.close, el('dd', null, dateText(d.stage === 'won' && S.wonOn[d.id] != null ? 0 : d.close))],
        [D.owner, ownerBox]
      ].forEach(function (f) {
        var x = el('div');
        x.appendChild(el('dt', null, f[0]));
        x.appendChild(f[1]);
        facts.appendChild(x);
      });
      bd.appendChild(facts);
      // The stages, a step each.
      var reached = STEPS.indexOf(d.stage === 'lost' ? S.prevStage[d.id] || 'negotiation' : d.stage);
      var steps = el('ol', 'sl-steps');
      steps.setAttribute('aria-label', D.steps);
      steps.setAttribute('data-state', d.stage === 'won' ? 'won' : d.stage === 'lost' ? 'lost' : 'open');
      STEPS.forEach(function (s, i) {
        var li = el('li');
        var sb = b(
          null,
          'step-' + s,
          null,
          function () {
            if (s !== d.stage) moveDeal(d.id, s, firstIn(s), 'step-' + s);
          },
          { title: fill(D.toStage, { stage: T.stages[s] }) }
        );
        if (i <= reached) sb.setAttribute('data-done', 'true');
        if (s === d.stage) sb.setAttribute('aria-current', 'step');
        sb.appendChild(el('span', null, T.stages[s]));
        li.appendChild(sb);
        steps.appendChild(li);
      });
      bd.appendChild(steps);
      if (d.stage === 'won' || d.stage === 'lost') {
        var won = d.stage === 'won';
        var bn = el('div', 'sl-banner');
        bn.setAttribute('data-tone', won ? 'success' : 'danger');
        bn.setAttribute('role', 'status');
        bn.appendChild(ctx.icon(won ? 'check' : 'close'));
        bn.appendChild(
          el(
            'span',
            null,
            won
              ? fill(D.wonOn, { d: dateText(S.wonOn[d.id] != null ? 0 : d.close) })
              : fill(D.lostWhy, { r: d.reason >= 0 ? T.reasons[d.reason] : '—' })
          )
        );
        bd.appendChild(bn);
        if (party && party.id === d.id && party.at === 'panel') partyHere = bn;
      }
      // The next step.
      if (isOpen(d)) {
        var ns = section(
          bd,
          D.next,
          S.nextEdit
            ? null
            : b('sl-link', 'next-edit', d.next ? U.edit : D.setNext, function () {
                ctx.set({
                  nextEdit: true,
                  nextDraft: {
                    text: d.next ? nextText(d.next) : '',
                    due: isoOf(d.next ? Math.max(0, d.next.due) : 1)
                  },
                  errors: {},
                  focus: 'next-text'
                });
              })
        );
        if (S.nextEdit) {
          var nf = el('div', 'sl-form');
          var nt = input('next-text', S.nextDraft.text, function (v) {
            ctx.keep(function (s) {
              s.nextDraft = { text: v, due: s.nextDraft.due };
            });
          });
          var nd = input(
            'next-due',
            S.nextDraft.due,
            function (v) {
              ctx.keep(function (s) {
                s.nextDraft = { text: s.nextDraft.text, due: v };
              });
            },
            'date',
            true
          );
          nd.min = isoOf(0);
          var nrow = el('div', 'sl-row2');
          nrow.appendChild(field(D.nextText, nt, S.errors.nextText ? U.required : null));
          nrow.appendChild(field(D.nextDue, nd, S.errors.nextDue ? U.badDate : null));
          nf.appendChild(nrow);
          var na = el('div', 'sl-actions');
          na.appendChild(
            primary(U.save, 'next-save', function () {
              var text = S.nextDraft.text.trim();
              var off = offsetOf(S.nextDraft.due);
              var errors = {};
              if (!text) errors.nextText = true;
              if (off == null) errors.nextDue = true;
              if (errors.nextText || errors.nextDue)
                return ctx.set({ errors: errors, focus: errors.nextText ? 'next-text' : 'next-due' });
              say(
                {
                  next: put(S.next, d.id, { t: -1, text: text, due: off }),
                  acts: put(S.acts, d.id, (S.acts[d.id] || []).concat([{ k: 'next', text: text }])),
                  nextEdit: false,
                  errors: {},
                  focus: 'next-edit'
                },
                'next'
              );
            })
          );
          na.appendChild(
            b('sl-alt', 'next-cancel', U.cancel, function () {
              ctx.set({ nextEdit: false, errors: {}, focus: 'next-edit' });
            })
          );
          nf.appendChild(na);
          ns.appendChild(nf);
        } else {
          var nb = el('div', 'sl-next');
          if (d.next) {
            nb.appendChild(el('span', null, nextText(d.next)));
            nb.appendChild(chip(dueTone(d.next.due), dueText(d.next.due), 'clock'));
          } else nb.appendChild(el('span', 'sl-muted', D.noNext));
          ns.appendChild(nb);
        }
      }
      // The people at the company.
      var ps = section(bd, D.people);
      var team =
        d.company != null
          ? PEOPLE.map(function (x, i) {
              return i;
            }).filter(function (i) {
              return PEOPLE[i][0] === d.company;
            })
          : [];
      if (!team.length) ps.appendChild(el('p', 'sl-muted', D.noPeople));
      else {
        var pl = el('ul', 'sl-people');
        team.forEach(function (i) {
          var li = el('li');
          li.appendChild(avatar(T.people[i][1], i));
          var tx = el('span', 'sl-people-text');
          tx.appendChild(
            b(null, 'deal-person-' + i, T.people[i][0], function () {
              openPanel({ person: i }, S.opener);
            })
          );
          var sm = el('small');
          sm.appendChild(document.createTextNode(T.people[i][2] + ' · '));
          sm.appendChild(ctx.tel(PEOPLE[i][2]));
          tx.appendChild(sm);
          li.appendChild(tx);
          li.appendChild(
            ib(null, 'call-' + i, 'bell', fill(D.call, { name: T.people[i][0] }), function () {
              say(
                { acts: put(S.acts, d.id, (S.acts[d.id] || []).concat([{ k: 'call', p: i }])), focus: 'call-' + i },
                'called',
                { p: i }
              );
            })
          );
          li.appendChild(
            ib(null, 'email-' + i, 'arrow', fill(D.email, { name: T.people[i][0] }), function () {
              say(
                { acts: put(S.acts, d.id, (S.acts[d.id] || []).concat([{ k: 'email', p: i }])), focus: 'email-' + i },
                'emailed',
                { p: i }
              );
            })
          );
          pl.appendChild(li);
        });
        ps.appendChild(pl);
      }
      // A note.
      var noteSec = el('section', 'sl-sec');
      var na2 = area('note-text', S.noteDraft, function (v) {
        ctx.keep({ noteDraft: v });
      });
      na2.placeholder = D.notePh;
      noteSec.appendChild(field(D.note, na2, S.errors.note ? D.noteEmpty : null));
      bd.appendChild(noteSec);
      var noteRow = el('div', 'sl-actions');
      noteRow.appendChild(
        b('sl-alt', 'note-add', D.noteAdd, function () {
          var text = S.noteDraft.trim();
          if (!text) return ctx.set({ errors: { note: true }, focus: 'note-text' });
          say(
            {
              acts: put(S.acts, d.id, (S.acts[d.id] || []).concat([{ k: 'note', text: text }])),
              noteDraft: '',
              errors: {},
              actFilter: 0,
              focus: 'note-text',
              freshAct: (S.acts[d.id] || []).length
            },
            'note'
          );
        })
      );
      noteSec.appendChild(noteRow);
      // The activity.
      var as = section(
        bd,
        D.activity,
        seg(
          D.filters,
          S.actFilter,
          'act-',
          function (i) {
            ctx.set({ actFilter: i });
          },
          D.filtersLabel
        )
      );
      var acts = activities(d).filter(function (a) {
        return !ACT_FILTER[S.actFilter] || a.k === ACT_FILTER[S.actFilter];
      });
      if (!acts.length) as.appendChild(el('p', 'sl-muted', D.noActs));
      else {
        var tl = el('ol', 'sl-timeline');
        acts.forEach(function (a) {
          var li = el('li');
          if (a.n != null && a.n === S.freshAct) {
            li.classList.add('sl-in');
            if (ctx.live) ctx.keep({ freshAct: null });
          }
          var k = el('span', 'sl-kind');
          k.setAttribute('data-kind', a.k);
          k.setAttribute('aria-hidden', 'true');
          k.appendChild(ctx.icon(KIND_ICON[a.k] || 'clock'));
          li.appendChild(k);
          var tx = el('div');
          tx.appendChild(el('p', null, a.text));
          tx.appendChild(el('small', null, fill(D.by, { name: a.by, when: a.when })));
          li.appendChild(tx);
          tl.appendChild(li);
        });
        as.appendChild(tl);
      }
      var foot = el('div', 'sl-side-foot');
      if (isOpen(d)) {
        foot.appendChild(
          b(
            'sl-alt',
            'deal-won',
            D.won,
            function () {
              moveDeal(d.id, 'won', firstIn('won'), 'deal-reopen');
            },
            { 'data-tone': 'success' }
          )
        );
        foot.appendChild(
          b(
            'sl-alt',
            'deal-lost',
            D.lost,
            function () {
              moveDeal(d.id, 'lost', firstIn('lost'), 'deal-lost');
            },
            { 'data-tone': 'danger' }
          )
        );
      } else {
        foot.appendChild(
          b('sl-alt', 'deal-reopen', D.reopen, function () {
            var back = S.prevStage[d.id];
            var stage = OPEN.indexOf(back) !== -1 ? back : 'negotiation';
            var patch = movePatch(d.id, stage, firstIn(stage), { k: 'reopen' });
            if (!patch) return;
            patch.focus = 'deal-won';
            say(patch, 'reopened', { deal: d.id }, true);
          })
        );
      }
      sp.panel.appendChild(foot);
      if (partyHere)
        afters.push(function () {
          burst(partyHere);
        });
    }

    if (S.person != null) {
      var C = T.contacts;
      var pi = S.person;
      var person = T.people[pi];
      var pinfo = PEOPLE[pi];
      var pc = pinfo[0];
      var ppanel = sidePanel(person[0], 'person-' + pi, fill(C.at, { title: person[2], company: T.companies[pc][0] }));
      var pb = ppanel.body;
      var prof = el('div', 'sl-profile');
      prof.appendChild(avatar(person[1], pi, 'lg'));
      var pt = el('span');
      pt.appendChild(el('strong', null, person[0]));
      pt.appendChild(el('small', null, person[2]));
      pt.appendChild(
        b(null, 'p-company', T.companies[pc][0], function () {
          openPanel({ company: pc }, S.opener);
        })
      );
      prof.appendChild(pt);
      pb.appendChild(prof);
      var plines = el('ul', 'sl-lines');
      var powner = COMPANIES[pc][1];
      [
        [C.mail, bdi(pinfo[1] + '@' + COMPANIES[pc][2] + '.example.com')],
        [C.phone, ctx.tel(pinfo[2])],
        [C.owner, document.createTextNode(T.reps[powner][0])],
        [C.last, document.createTextNode(plural(T.plural.ago, pinfo[3]))]
      ].forEach(function (r) {
        var li = el('li');
        li.appendChild(el('span', 'sl-muted', r[0]));
        var v = el('b');
        v.appendChild(r[1]);
        li.appendChild(v);
        plines.appendChild(li);
      });
      pb.appendChild(plines);
      var pacts = el('div', 'sl-actions');
      pacts.appendChild(
        primary(C.email, 'p-email', function () {
          say({ focus: 'p-email' }, 'emailed', { p: pi });
        })
      );
      pacts.appendChild(
        b('sl-alt', 'p-call', C.call, function () {
          say({ focus: 'p-call' }, 'called', { p: pi });
        })
      );
      pacts.appendChild(
        b('sl-alt', 'p-task', C.task, function () {
          var id = 500 + S.tasksAdded.length + 1;
          say(
            { tasksAdded: S.tasksAdded.concat([{ id: id, text: '', p: pi, h: 17, m: 30 }]), focus: 'p-task' },
            'taskAdded'
          );
        })
      );
      pb.appendChild(pacts);
      var pds = section(pb, C.deals);
      dealLines(
        pds,
        deals.filter(function (x) {
          return x.company === pc;
        }),
        'p-deal-'
      );
    }

    function dealLines(box, list, kp) {
      if (!list.length) {
        box.appendChild(el('p', 'sl-muted', T.contacts.noDeals));
        return;
      }
      var ul = el('ul', 'sl-lines');
      list.forEach(function (x) {
        var li = el('li');
        var nm = el('span');
        nm.appendChild(
          b('sl-open', kp + x.id, x.offer, function () {
            openPanel({ deal: x.id }, S.opener);
          })
        );
        nm.appendChild(hold('small', null, money(x.value)));
        li.appendChild(nm);
        li.appendChild(stagePill(x.stage));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }

    if (S.company != null) {
      var CC = T.contacts;
      var ci = S.company;
      var co = T.companies[ci];
      var cpanel = sidePanel(co[0], 'company-' + ci, co[2] + ' · ' + co[3]);
      var cb = cpanel.body;
      var cprof = el('div', 'sl-profile');
      cprof.appendChild(logo(ci, 'lg'));
      var cpt = el('span');
      cpt.appendChild(el('strong', null, co[0]));
      cpt.appendChild(el('small', null, co[2] + ' · ' + co[3]));
      cprof.appendChild(cpt);
      cb.appendChild(cprof);
      var mine = deals.filter(function (x) {
        return x.company === ci;
      });
      var cl = el('ul', 'sl-lines');
      [
        [CC.website, bdi(COMPANIES[ci][2] + '.example.com')],
        [CC.size, document.createTextNode(ctx.num(COMPANIES[ci][0]))],
        [CC.owner, document.createTextNode(T.reps[COMPANIES[ci][1]][0])],
        [
          CC.openValue,
          money(
            sum(mine.filter(isOpen), function (x) {
              return x.value;
            })
          )
        ]
      ].forEach(function (r) {
        var li = el('li');
        li.appendChild(el('span', 'sl-muted', r[0]));
        var v = el('b');
        v.appendChild(r[1]);
        li.appendChild(v);
        cl.appendChild(li);
      });
      cb.appendChild(cl);
      var cps = section(cb, CC.members);
      var members = el('ul', 'sl-people');
      PEOPLE.forEach(function (x, i) {
        if (x[0] !== ci) return;
        var li = el('li');
        li.appendChild(avatar(T.people[i][1], i));
        var tx = el('span', 'sl-people-text');
        tx.appendChild(
          b(null, 'c-person-' + i, T.people[i][0], function () {
            openPanel({ person: i }, S.opener);
          })
        );
        tx.appendChild(el('small', null, T.people[i][2]));
        li.appendChild(tx);
        members.appendChild(li);
      });
      cps.appendChild(members);
      var cds = section(cb, CC.deals);
      dealLines(cds, mine, 'c-deal-');
      var cf = el('div', 'sl-side-foot');
      cf.appendChild(
        primary(CC.newDeal, 'c-new-deal', function () {
          openNew(0, 'c-new-deal', co[0]);
        })
      );
      cpanel.panel.appendChild(cf);
    }

    if (S.dialog === 'new') {
      var N = T.newDeal;
      var dr = S.draft;
      var m = modal(N.title, 'dlg-new');
      var keepDraft = function (key) {
        return function (v) {
          ctx.keep(function (s) {
            s.draft = put(s.draft, key, v);
          });
        };
      };
      var addDeal = function () {
        var company = S.draft.company.trim();
        var name = S.draft.name.trim();
        var value = parseAmount(S.draft.value);
        var errors = {};
        if (!company) errors.company = true;
        if (!name) errors.name = true;
        if (!(value > 0)) errors.value = true;
        if (errors.company || errors.name || errors.value)
          return ctx.set({
            errors: errors,
            focus: errors.company ? 'nd-company' : errors.name ? 'nd-name' : 'nd-value'
          });
        var id =
          Math.max.apply(
            null,
            DEALS.map(function (x) {
              return x[0];
            }).concat(
              S.added.map(function (a) {
                return a.id;
              })
            )
          ) + 1;
        var known = -1;
        T.companies.forEach(function (c, i) {
          if (norm(c[0]) === norm(company)) known = i;
        });
        var stage = OPEN[S.draft.stage] || 'new';
        var close = offsetOf(S.draft.close);
        var order = orderOf(deals).slice();
        var first = firstIn(stage);
        order.splice(first != null ? order.indexOf(first) : 0, 0, id);
        say(
          {
            added: S.added.concat([
              {
                id: id,
                company: known >= 0 ? known : null,
                companyText: company,
                name: name,
                value: Math.round(value),
                stage: stage,
                owner: S.draft.owner,
                close: close == null ? 30 : close
              }
            ]),
            order: order,
            dialog: null,
            errors: {},
            page: 'pipeline',
            view: 0,
            owner: -1,
            band: 0,
            pq: '',
            deal: null,
            person: null,
            company: null,
            landed: id,
            boardTo: stage,
            focus: 'open-' + id
          },
          'added',
          { deal: id }
        );
        ctx.reveal('.sl-board');
      };
      var onEnter = function (n) {
        n.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            addDeal();
          }
        });
        return n;
      };
      var coIn = onEnter(input('nd-company', dr.company, keepDraft('company')));
      coIn.placeholder = N.companyPh;
      coIn.setAttribute('autocomplete', 'off');
      coIn.setAttribute('list', 'sl-companies');
      var dl = el('datalist');
      dl.id = 'sl-companies';
      T.companies.forEach(function (c) {
        var o = el('option');
        o.value = c[0];
        dl.appendChild(o);
      });
      m.appendChild(field(N.company, coIn, S.errors.company ? U.required : null));
      m.appendChild(dl);
      var nmIn = onEnter(input('nd-name', dr.name, keepDraft('name')));
      nmIn.placeholder = N.namePh;
      m.appendChild(field(N.name, nmIn, S.errors.name ? U.required : null));
      var row = el('div', 'sl-row2');
      var vIn = onEnter(input('nd-value', dr.value, keepDraft('value')));
      vIn.setAttribute('inputmode', 'decimal');
      row.appendChild(field(N.value, vIn, S.errors.value ? U.badValue : null));
      row.appendChild(
        field(
          N.stage,
          select(
            'nd-stage',
            OPEN.map(function (s) {
              return T.stages[s];
            }),
            dr.stage,
            function (v) {
              ctx.keep(function (s) {
                s.draft = put(s.draft, 'stage', v);
              });
            }
          )
        )
      );
      m.appendChild(row);
      var row2 = el('div', 'sl-row2');
      row2.appendChild(
        field(
          N.owner,
          select(
            'nd-owner',
            T.reps.map(function (r) {
              return r[0];
            }),
            dr.owner,
            function (v) {
              ctx.keep(function (s) {
                s.draft = put(s.draft, 'owner', v);
              });
            }
          )
        )
      );
      var cIn = input('nd-close', dr.close, keepDraft('close'), 'date', true);
      cIn.min = isoOf(0);
      row2.appendChild(field(N.close, cIn));
      m.appendChild(row2);
      dialogKeys(m, 'nd-cancel', primary(N.add, 'nd-add', addDeal));
    }

    if (S.dialog === 'lost' && byId[S.lostFor]) {
      var L = T.lost;
      var target = byId[S.lostFor];
      var lm = modal(L.title, 'dlg-lost', 'alertdialog');
      lm.appendChild(el('p', null, fill(L.lead, { name: target.name })));
      var rsel = select('lost-reason', [L.choose].concat(T.reasons), S.lostDraft.r + 1, function (v) {
        ctx.keep(function (s) {
          s.lostDraft = { r: v - 1, text: s.lostDraft.text };
        });
      });
      lm.appendChild(field(L.reason, rsel, S.errors.reason ? L.err : null));
      var lt = area('lost-text', S.lostDraft.text, function (v) {
        ctx.keep(function (s) {
          s.lostDraft = { r: s.lostDraft.r, text: v };
        });
      });
      lm.appendChild(field(L.details, lt));
      dialogKeys(
        lm,
        'lost-cancel',
        b('sl-danger-btn', 'lost-go', L.go, function () {
          var id = S.lostFor;
          if (S.lostDraft.r < 0) return ctx.set({ errors: { reason: true }, focus: 'lost-reason' });
          var patch = movePatch(id, 'lost', S.lostBefore != null ? S.lostBefore : firstIn('lost')) || {};
          patch.reasons = put(S.reasons, id, S.lostDraft.r);
          patch.dialog = null;
          patch.errors = {};
          patch.focus = S.deal === id ? 'deal-reopen' : S.page === 'pipeline' && S.view === 0 ? 'move-' + id : null;
          say(patch, 'lost', { deal: id }, true);
        })
      );
    }

    if (S.dialog === 'keys') {
      var K = T.shortcuts;
      var km = modal(K[0], 'dlg-keys');
      var kl = el('ul', 'sl-keys');
      K[1].forEach(function (r) {
        var li = el('li');
        li.appendChild(el('span', null, r[1]));
        var kk = el('span', 'sl-kbd', r[0]);
        kk.setAttribute('dir', 'ltr');
        li.appendChild(kk);
        kl.appendChild(li);
      });
      km.appendChild(kl);
    }

    drawToast();
    focusLater();
    if (ctx.live && (afters.length || counters.length))
      Promise.resolve().then(function () {
        if (!app.isConnected) return;
        afters.forEach(function (fn) {
          fn();
        });
        counters.forEach(function (c) {
          var node = c[0];
          var t0 = performance.now();
          node.textContent = c[2](0);
          var step = function (now) {
            if (!node.isConnected) return;
            var p = Math.min(1, (now - t0) / 750);
            var e = 1 - Math.pow(1 - p, 3);
            node.textContent = c[2](p < 1 ? c[1] * e : c[1]);
            if (p < 1) root.requestAnimationFrame(step);
          };
          root.requestAnimationFrame(step);
        });
      });
    return app;
  }

  // The «Screens» panel (catalog plan, phase 2): the example moved to a screen of the CRM's blueprint
  // (blueprints/crm.js). What was open (a popover, the drawer, a card's menu, a side panel, a dialog, the toast and its
  // undo) closes, and a signed-out example is signed in again. Returns false for a screen the example does not draw.
  var SCREENS = ['overview', 'pipeline', 'deal', 'newDeal', 'contacts', 'profile', 'tasks', 'search'];
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var lang = opts && opts.lang === 'en' ? 'en' : 'ar';
    s.out = false;
    s.pop = null;
    s.drawer = false;
    s.menu = null;
    s.deal = null;
    s.person = null;
    s.company = null;
    s.dialog = null;
    s.lostFor = null;
    s.lostBefore = null;
    s.lostDraft = { r: -1, text: '' };
    s.nextEdit = false;
    s.noteDraft = '';
    s.actFilter = 0;
    s.errors = {};
    s.toast = null;
    s.undo = null;
    s.loading = false;
    s.exporting = false;
    s.focus = null;
    s.opener = null;
    s.dlgOpener = null;
    s.enter = null;
    s.landed = null;
    s.party = null;
    s.boardTo = null;
    s.ticked = null;
    if (screen === 'overview') {
      s.page = 'overview';
      s.team = 0;
    } else if (screen === 'pipeline') {
      // The board with every deal showing (no owner, value or word filter).
      s.page = 'pipeline';
      s.view = 0;
      s.owner = -1;
      s.band = 0;
      s.pq = '';
    } else if (screen === 'deal') {
      // The Alsalama Hospital deal in negotiation, with its activity, over the board.
      s.page = 'pipeline';
      s.deal = 209;
      s.enter = 'panel';
    } else if (screen === 'newDeal') {
      s.page = 'pipeline';
      s.dialog = 'new';
      s.draft = { company: '', name: '', value: '', stage: 0, owner: 0, close: '' };
      s.enter = 'dialog';
    } else if (screen === 'contacts') {
      s.page = 'contacts';
      s.ctab = 0;
      s.cq = '';
    } else if (screen === 'profile') {
      // Nakheel Tech's profile (two people, a deal in negotiation and a won one) over the companies tab.
      s.page = 'contacts';
      s.ctab = 1;
      s.cq = '';
      s.company = 0;
      s.enter = 'panel';
    } else if (screen === 'tasks') {
      s.page = 'tasks';
      s.ttab = 0;
    } else if (screen === 'search') {
      // A company's name in the header's search: its deals, its people and the company itself, grouped.
      s.page = 'overview';
      s.gq = lang === 'en' ? 'Nakheel' : 'نخيل';
      s.gsel = 0;
      s.pop = 'search';
      s.enter = 'pop';
    }
    return true;
  }

  H.scenes.sales = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
