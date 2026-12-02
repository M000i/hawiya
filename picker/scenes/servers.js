/*
 * Preview scene «servers»: an operations console that works (owner's request, 2026-11-30: five examples per project
 * type, «an experience close to 100%»). Browser: window.Hawiya.scenes.servers.
 *
 * Services, servers, incidents, logs, alerts and deploys of one product, in production and staging:
 *   - Overview: a banner says how the services are, the numbers of the hour, four live charts (CPU, memory,
 *     requests per second, p95 latency) whose lines move on every refresh while the scene is on screen (the paths
 *     shift in place, nothing else is drawn again; the pause key and the refresh list stop them), the time range
 *     and region change them, 90-day uptime bars per service say each day under the pointer or the arrow keys,
 *     recent events and the busiest servers.
 *   - Servers: search, a status filter with counts, region, sortable columns (cards on a narrow preview); a server
 *     opens a side panel with its own live charts and processes, a restart that asks first and comes back healthy,
 *     and a console that answers help, uptime, df, free, clear and exit.
 *   - Incidents: open / acknowledged / resolved with counts, a timeline, keys that move an incident, an on-call to
 *     assign, an update to post (checked), and the public status page as the customers see it.
 *   - Logs: a stream that adds a line every second (pause and resume), level chips, a service filter, a search that
 *     marks what it found, wrapped or single lines, and a line's details.
 *   - Alerts: rules with switches and thresholds edited in place (checked; the charts draw the new line), the
 *     notification channels with a test; Deploys: the history with a roll back that asks first.
 * The header switches the environment (other servers, incidents and figures, after a short loading), shows the
 * notifications and the account menu. Toasts confirm what was done.
 *
 * Sample content in both preview languages. Text-only DOM, logical properties, only the identity's CSS variables.
 * Numbers use ctx.num. The state holds indexes, ids, host names and what the user typed, never language text.
 *
 * Charts (add-ons batch 4): the four live lines take the identity's chart colors in order (--color-chart-1 … 4) and
 * follow its chart and number style (straight or smooth, width, the soft area, grid lines: ctx.chartPath and the
 * --chart-* variables; each chart already writes its current value over it), the numbers of the hour are its number
 * cards (ctx.kpi, a colored dot by the label for how each stands), requests through ctx.compact and the «live» marker is
 * ctx.liveMark.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
  var ICONS = {
    overview: 'home',
    servers: 'settings',
    incidents: 'bell',
    logs: 'menu',
    alerts: 'check',
    deploys: 'play'
  };
  var REFRESH = [0, 2, 10, 30]; // seconds between two updates of the charts (0: none)
  var RANGE_MIN = [15, 60, 360, 1440];
  var POINTS = 40;
  var W = 300; // the charts' drawing box (stretched to their place)
  var HGT = 100;
  var START = 14 * 3600 + 32 * 60; // the example's clock starts at 14:32:00
  var MAX_LINES = 120;
  var KINDS = ['cpu', 'mem', 'rps', 'p95'];
  var LEVELS = ['info', 'warn', 'error'];
  var LEVEL_TAGS = ['INFO', 'WARN', 'ERROR'];
  var CODES = ['api', 'web', 'payments', 'search', 'db', 'notify'];
  var REGION_CODES = ['me-riyadh-1', 'me-jeddah-1', 'eu-central-1'];
  var SORTS = ['name', 'region', 'cpu', 'mem', 'status', 'uptime'];
  var CH_GLYPHS = ['@', '#', '+', '{}'];

  // Servers of each environment: [host, region, role (service), CPU %, memory %, status, uptime (hours), address, type]
  var SERVERS = [
    [
      ['api-prod-01', 0, 0, 42, 61, 'ok', 554, '10.0.1.11', 'c7g.xlarge'],
      ['api-prod-02', 0, 0, 38, 58, 'ok', 554, '10.0.1.12', 'c7g.xlarge'],
      ['api-prod-03', 1, 0, 88, 72, 'warn', 131, '10.1.1.13', 'c7g.xlarge'],
      ['web-prod-01', 0, 1, 24, 44, 'ok', 1210, '10.0.2.21', 'm7g.large'],
      ['web-prod-02', 2, 1, 21, 40, 'ok', 1210, '10.2.2.22', 'm7g.large'],
      ['pay-prod-01', 0, 2, 0, 0, 'down', 0, '10.0.3.31', 'c7g.large'],
      ['pay-prod-02', 1, 2, 79, 81, 'warn', 76, '10.1.3.32', 'c7g.large'],
      ['search-prod-01', 0, 3, 71, 89, 'warn', 302, '10.0.4.41', 'r7g.xlarge'],
      ['db-prod-01', 0, 4, 55, 76, 'ok', 2160, '10.0.5.51', 'r7g.2xlarge'],
      ['db-prod-02', 1, 4, 49, 74, 'ok', 2160, '10.1.5.52', 'r7g.2xlarge'],
      ['queue-prod-01', 2, 5, 18, 35, 'ok', 890, '10.2.6.61', 't4g.medium'],
      ['cache-prod-01', 0, 0, 31, 67, 'ok', 890, '10.0.7.71', 'r7g.large']
    ],
    [
      ['api-stg-01', 0, 0, 22, 41, 'ok', 70, '10.9.1.11', 't4g.large'],
      ['web-stg-01', 0, 1, 12, 30, 'ok', 70, '10.9.2.21', 't4g.medium'],
      ['worker-stg-01', 0, 5, 91, 64, 'warn', 9, '10.9.6.61', 't4g.medium'],
      ['db-stg-01', 1, 4, 35, 58, 'ok', 410, '10.9.5.51', 'r7g.large'],
      ['search-stg-01', 1, 3, 0, 0, 'down', 0, '10.9.4.41', 'r7g.large']
    ]
  ];
  // The busiest processes of each role: [name, CPU share, memory share]
  var PROCS = [
    [
      ['node api', 31.4, 22.5],
      ['nginx', 6.2, 1.8],
      ['redis-server', 2.1, 9.7],
      ['node_exporter', 0.6, 0.4]
    ],
    [
      ['node web', 14.8, 18.2],
      ['nginx', 4.1, 1.2],
      ['node_exporter', 0.5, 0.4]
    ],
    [
      ['java payments', 42.3, 38.4],
      ['envoy', 5.4, 3.1],
      ['node_exporter', 0.6, 0.4]
    ],
    [
      ['opensearch', 48.2, 61.5],
      ['nginx', 3.3, 1.0],
      ['node_exporter', 0.6, 0.4]
    ],
    [
      ['postgres', 38.6, 52.3],
      ['pgbouncer', 2.7, 1.4],
      ['node_exporter', 0.5, 0.4]
    ],
    [
      ['worker', 12.1, 14.6],
      ['rabbitmq', 6.8, 11.2],
      ['node_exporter', 0.4, 0.4]
    ]
  ];
  // [id, environment, service, severity (0 critical), status, started (minutes ago), lasted (minutes, when resolved),
  //  on-call (person), alert rule (-1: reported by people), title and note (index), phase of the note]
  var INCIDENTS = [
    ['INC-2041', 0, 2, 0, 'open', 12, 0, 0, 3, 0, 0],
    ['INC-2040', 0, 3, 1, 'open', 34, 0, 1, 2, 1, 1],
    ['INC-2039', 0, 5, 2, 'ack', 124, 0, 2, -1, 2, 1],
    ['INC-2038', 0, 4, 1, 'resolved', 1500, 42, 3, -1, 3, 2],
    ['INC-2036', 0, 1, 2, 'resolved', 4400, 18, 1, -1, 4, 2],
    ['INC-118', 1, 0, 2, 'open', 25, 0, 1, 0, 5, 0],
    ['INC-117', 1, 3, 1, 'ack', 70, 0, 3, -1, 6, 1],
    ['INC-116', 1, 4, 1, 'resolved', 2900, 25, 2, -1, 7, 2]
  ];
  // Deploys of each environment, newest first: [version, service, change, by (person), minutes ago, status]
  var DEPLOYS = [
    [
      ['v2.14.3', 0, 0, 1, 47, 'ok'],
      ['v5.2.0', 2, 2, 2, 190, 'ok'],
      ['v2.14.2', 0, 1, 1, 1480, 'ok'],
      ['v3.8.1', 3, 3, 3, 2950, 'failed'],
      ['v3.8.0', 3, 3, 3, 3010, 'ok'],
      ['v5.1.4', 2, 1, 2, 5800, 'ok'],
      ['v1.9.0', 5, 5, 0, 8700, 'ok']
    ],
    [
      ['v2.15.0-rc.1', 0, 0, 1, 15, 'ok'],
      ['v3.9.0-rc.2', 3, 3, 3, 65, 'failed'],
      ['v3.9.0-rc.1', 3, 3, 3, 240, 'ok'],
      ['v2.14.3', 0, 1, 1, 1500, 'ok'],
      ['v4.0.0-beta.2', 4, 4, 2, 4300, 'ok']
    ]
  ];
  // Alert rules: [metric, threshold, unit, lowest, highest, for (minutes), severity, channels]
  var RULES = [
    ['cpu', 85, 'pct', 1, 100, 5, 1, [0, 1]],
    ['mem', 90, 'pct', 1, 100, 10, 2, [0]],
    ['p95', 500, 'ms', 50, 10000, 5, 1, [0, 1, 2]],
    ['errors', 2, 'pct', 0.1, 100, 3, 0, [0, 1, 2, 3]],
    ['disk', 80, 'pct', 1, 100, 15, 2, [0]]
  ];
  // The log lines the services write: [level, service, the technical part]
  var LOGS = [
    ['info', 0, 'GET /v1/products 200 {ms}ms'],
    ['info', 0, 'POST /v1/cart 201 {ms}ms'],
    ['info', 2, 'charge.succeeded order={id}'],
    ['info', 1, 'GET / 200 {ms}ms'],
    ['info', 5, 'sms.sent to=+9665****{d4}'],
    ['info', 4, 'checkpoint complete {ms}ms'],
    ['info', 3, 'GET /v1/search 200 {ms}ms'],
    ['warn', 3, 'slow query {ms}ms'],
    ['warn', 4, 'replica lag {s}s'],
    ['warn', 0, 'rate limit {n}/1000 rpm'],
    ['warn', 5, 'provider retry {r}/3'],
    ['error', 2, 'gateway 502 ECONNRESET'],
    ['error', 3, 'timeout after 3000ms'],
    ['error', 0, 'upstream payments unavailable']
  ];
  // The header's notifications: [token, minutes ago, where it leads]
  var NOTES = [
    [null, 12, 'incident'],
    ['api-prod-03', 19, 'server'],
    ['v2.14.3', 47, 'deploys'],
    [null, 1500, 'overview']
  ];
  // Recent events of each environment: [tone, text, token, minutes ago]
  var FEED = [
    [
      ['down', 0, 'INC-2041', 12],
      ['warn', 1, 'api-prod-03', 19],
      ['ok', 2, 'v2.14.3', 47],
      ['info', 3, 'INC-2039', 124]
    ],
    [
      ['ok', 5, 'v2.15.0-rc.1', 15],
      ['warn', 1, 'worker-stg-01', 33],
      ['down', 4, 'search-stg-01', 70]
    ]
  ];

  var TEXT = {
    ar: {
      tag: 'مراقبة التشغيل',
      envLabel: 'البيئة',
      envs: ['الإنتاج', 'التجريبية'],
      envNames: ['بيئة الإنتاج', 'البيئة التجريبية'],
      regions: ['كل المناطق', 'الرياض', 'جدة', 'فرانكفورت'],
      nav: 'أقسام اللوحة',
      sections: ['المراقبة', 'الإدارة'],
      pages: {
        overview: 'نظرة عامة',
        servers: 'الخوادم',
        incidents: 'الحوادث',
        logs: 'السجلات',
        alerts: 'التنبيهات',
        deploys: 'النشر'
      },
      me: ['ريم الحربي', 'مهندسة موثوقية الأنظمة', 'ر', 'reem@example.com'],
      people: [
        ['ريم الحربي', 'ر'],
        ['فهد الدوسري', 'ف'],
        ['نورة القحطاني', 'ن'],
        ['ماجد الغامدي', 'م']
      ],
      services: ['بوابة API', 'الموقع', 'المدفوعات', 'البحث', 'قاعدة البيانات', 'الإشعارات'],
      ago: {
        now: 'الآن',
        m: {
          one: 'قبل دقيقة',
          two: 'قبل دقيقتين',
          few: 'قبل {n} دقائق',
          many: 'قبل {n} دقيقة',
          other: 'قبل {n} دقيقة'
        },
        h: { one: 'قبل ساعة', two: 'قبل ساعتين', few: 'قبل {n} ساعات', many: 'قبل {n} ساعة', other: 'قبل {n} ساعة' },
        d: { one: 'أمس', two: 'قبل يومين', few: 'قبل {n} أيام', many: 'قبل {n} يومًا', other: 'قبل {n} يوم' }
      },
      dur: {
        m: { one: 'دقيقة', two: 'دقيقتان', few: '{n} دقائق', many: '{n} دقيقة', other: '{n} دقيقة' },
        h: { one: 'ساعة', two: 'ساعتان', few: '{n} ساعات', many: '{n} ساعة', other: '{n} ساعة' },
        d: { one: 'يوم', two: 'يومان', few: '{n} أيام', many: '{n} يومًا', other: '{n} يوم' }
      },
      units: { rps: 'طلب/ث', ms: 'ملي ثانية' },
      ui: {
        menu: 'القائمة',
        close: 'إغلاق',
        cancel: 'إلغاء',
        notes: 'الإشعارات',
        markRead: 'تحديد الكل كمقروء',
        account: 'حسابك',
        live: 'مباشر',
        paused: 'متوقف مؤقتًا',
        updated: 'آخر تحديث {t}',
        profile: 'الملف الشخصي',
        oncall: 'جدول المناوبة',
        signOut: 'تسجيل الخروج',
        out: ['خرجت من حسابك', 'ادخل مرة أخرى لمتابعة الأنظمة.', 'ادخل مرة أخرى'],
        sortBy: 'رتّب حسب {x}',
        sort: 'الترتيب',
        loading: 'جارٍ تحميل بيانات البيئة…'
      },
      svc: { ok: 'تعمل', degraded: 'أداء منخفض', down: 'متوقفة' },
      srv: { ok: 'سليم', warn: 'تحذير', down: 'متوقف', restarting: 'يُعاد تشغيله…' },
      notes: [
        'حادثة حرجة جديدة في المدفوعات',
        'المعالج تجاوز حد التنبيه على {x}',
        'نجح نشر الإصدار {x}',
        'تقرير التوافر الأسبوعي جاهز'
      ],
      feed: {
        title: 'آخر الأحداث',
        all: 'اعرض الحوادث',
        items: [
          'فُتحت الحادثة {x}: فشل بعض عمليات الدفع',
          'المعالج تجاوز حد التنبيه على {x}',
          'نُشر الإصدار {x} من بوابة API',
          'استُلمت الحادثة {x} في الإشعارات',
          'توقف الخادم {x} عن الاستجابة',
          'نُشرت النسخة التجريبية {x}'
        ],
        user: {
          restart: 'أُعيد تشغيل الخادم {x}',
          acked: 'استُلمت الحادثة {x}',
          resolved: 'حُلّت الحادثة {x}',
          reopened: 'أُعيد فتح الحادثة {x}',
          rollback: 'رجوع إلى الإصدار {x}'
        }
      },
      overview: {
        range: 'الفترة',
        ranges: ['آخر 15 دقيقة', 'آخر ساعة', 'آخر 6 ساعات', 'آخر 24 ساعة'],
        since: ['قبل 15 دقيقة', 'قبل ساعة', 'قبل 6 ساعات', 'قبل 24 ساعة'],
        refresh: 'التحديث التلقائي',
        refreshes: ['بلا تحديث', 'كل ثانيتين', 'كل 10 ثوانٍ', 'كل 30 ثانية'],
        region: 'المنطقة',
        pause: 'أوقف مؤقتًا',
        resume: 'استأنف',
        banner: {
          ok: ['كل الأنظمة تعمل بشكل طبيعي', 'لا حوادث مفتوحة في هذه البيئة.'],
          degraded: ['بعض الخدمات أداؤها منخفض', 'نتابع المشكلة، والخدمات الأخرى تعمل.'],
          down: ['انقطاع في بعض الخدمات', 'فريق المناوبة يعمل على الحل الآن.'],
          lists: ['متوقفة: {x}', 'أداء منخفض: {x}'],
          link: 'اعرض الحوادث'
        },
        stats: [
          ['التوافر خلال 30 يومًا', 'الهدف {x}'],
          ['معدل الأخطاء', 'آخر 5 دقائق'],
          ['حوادث لم تُحل', 'حرجة: {x}'],
          ['خوادم سليمة', 'من أصل {x}']
        ],
        charts: [
          ['المعالج', 'متوسط الخوادم'],
          ['الذاكرة', 'متوسط الخوادم'],
          ['الطلبات في الثانية', 'كل الخدمات'],
          ['زمن الاستجابة p95', 'بوابة API']
        ],
        now: 'الآن',
        peak: 'الأعلى {x}',
        avg: 'المتوسط {x}',
        limit: 'حد التنبيه {x}',
        summary: '{name}: الآن {now}، والأعلى {peak}، والمتوسط {avg}',
        services: ['حالة الخدمات', 'التوافر خلال 90 يومًا'],
        ends: ['قبل 90 يومًا', 'قبل 30 يومًا', 'اليوم'],
        bar: 'توافر {name} خلال 90 يومًا',
        day: { ok: 'بلا حوادث', down: 'انقطاع لمدة {x}', degraded: 'بطء لمدة {x}' },
        busy: 'أكثر الخوادم حملًا'
      },
      servers: {
        lead: 'كل خوادم {x}، وحملها الآن.',
        search: 'ابحث بالاسم أو العنوان',
        filter: 'الحالة',
        filters: ['الكل', 'سليمة', 'تحذير', 'متوقفة'],
        head: ['الخادم', 'المنطقة', 'المعالج', 'الذاكرة', 'الحالة', 'مدة التشغيل'],
        count: 'الظاهر {x} من {y}',
        fresh: 'أقل من ساعة',
        none: ['لا خوادم تطابق ما اخترته.', 'جرّب اسمًا آخر، أو اختر «الكل».', 'امسح البحث']
      },
      server: {
        facts: ['العنوان', 'المنطقة', 'الدور', 'النظام', 'النوع', 'مدة التشغيل'],
        os: 'Ubuntu 24.04 LTS',
        procs: 'العمليات الأعلى استهلاكًا',
        procHead: ['PID', 'العملية', 'المعالج', 'الذاكرة'],
        noProcs: 'لا عمليات تعمل الآن.',
        restart: 'أعد التشغيل',
        restarting: 'يُعاد التشغيل…',
        steps: ['إيقاف الخدمات', 'إعادة الإقلاع', 'فحص السلامة'],
        console: 'افتح الطرفية',
        downHint: 'الخادم متوقف، فأعد تشغيله أولًا.',
        confirm: [
          'إعادة تشغيل {x}؟',
          'يتوقف الخادم عن استقبال الطلبات قرابة دقيقة ثم يعود وحده، وتنتقل طلباته إلى الخوادم الأخرى في أثناء ذلك.',
          'نعم، أعد التشغيل'
        ]
      },
      term: {
        title: 'الطرفية: {x}',
        label: 'اكتب أمرًا ثم اضغط Enter',
        hello: 'متصل بالخادم {x}. اكتب help لعرض الأوامر.',
        help: 'الأوامر المتاحة:',
        cmds: [
          ['help', 'يعرض هذه القائمة'],
          ['uptime', 'مدة التشغيل ومتوسط الحمل'],
          ['df', 'المساحة في الأقراص'],
          ['free', 'الذاكرة المستخدمة والمتاحة'],
          ['clear', 'يمسح الشاشة'],
          ['exit', 'يغلق الطرفية']
        ],
        unknown: 'أمر غير معروف: {x}. اكتب help لعرض الأوامر.'
      },
      incidents: {
        lead: 'ما يحدث الآن، ومن يتابعه.',
        tabs: ['مفتوحة', 'مُستلَمة', 'محلولة'],
        sev: ['حرجة', 'كبيرة', 'بسيطة'],
        status: { open: 'مفتوحة', ack: 'مُستلَمة', resolved: 'محلولة' },
        empty: 'لا حوادث هنا، وكل شيء على ما يرام.',
        facts: ['الخدمة', 'بدأت', 'المدة', 'المناوب'],
        ack: 'استلم الحادثة',
        resolve: 'علّمها محلولة',
        reopen: 'أعد فتحها',
        preview: 'معاينة صفحة الحالة',
        assignLabel: 'إسناد إلى',
        assign: 'أسند',
        update: 'انشر تحديثًا',
        phase: 'المرحلة',
        phases: ['نتحقق من المشكلة', 'عرفنا السبب', 'نراقب الحل'],
        text: 'نص التحديث',
        hint: 'يظهر التحديث في صفحة الحالة العامة.',
        post: 'انشر التحديث',
        required: 'اكتب نص التحديث أولًا.',
        timeline: 'سجل الحادثة',
        events: {
          triggered: 'فُتحت تلقائيًا من تنبيه «{x}»',
          reported: 'فُتحت يدويًا بعد بلاغ من فريق الدعم',
          notified: 'أُبلغ المناوب',
          acked: 'استُلمت الحادثة',
          resolved: 'حُلّت الحادثة',
          reopened: 'أُعيد فتح الحادثة',
          assigned: 'أُسندت إلى {x}',
          update: 'تحديث للعملاء: {x}'
        },
        titles: [
          'فشل بعض عمليات الدفع بالبطاقات',
          'نتائج البحث أبطأ من المعتاد',
          'رسائل التحقق النصية تصل متأخرة',
          'تأخر النسخ إلى قاعدة بيانات جدة',
          'صور ناقصة في بعض صفحات المنتجات',
          'مهام الاختبار تتجاوز المهلة',
          'خادم البحث التجريبي لا يستجيب',
          'ترحيل البيانات أقفل جدول الطلبات'
        ],
        notes: [
          'نرى أخطاء من مزوّد الدفع، ونحوّل العمليات إلى الخادم الاحتياطي.',
          'زاد الضغط على الفهرس بعد حملة العروض، ونضيف خادم بحث.',
          'مزوّد الرسائل يؤخر الإرسال في بعض المناطق، ونتابع معه.',
          'عاد النسخ إلى طبيعته بعد إعادة تشغيل النسخة الاحتياطية.',
          'أُعيد رفع الصور الناقصة، ومُسحت الذاكرة المؤقتة.',
          'المهام الطويلة تحتاج مهلة أطول، ونعدّل الإعداد.',
          'نفدت ذاكرة الخادم، وسنعيد تشغيله بعد حفظ السجلات.',
          'أُوقف الترحيل، ثم أُعيد على دفعات صغيرة.'
        ]
      },
      statusPage: {
        title: 'معاينة صفحة الحالة',
        note: 'هكذا يرى عملاؤك صفحة الحالة الآن.',
        heading: 'حالة خدمات {x}',
        ok: 'كل الخدمات تعمل بشكل طبيعي',
        issues: 'نواجه مشكلة في بعض الخدمات',
        current: 'الحوادث الجارية',
        none: 'لا حوادث جارية.',
        subscribe: 'اشترك في التحديثات'
      },
      logs: {
        lead: 'ما تكتبه الخدمات الآن، سطرًا بسطر.',
        pause: 'أوقف البث',
        resume: 'استأنف البث',
        levels: ['معلومات', 'تحذيرات', 'أخطاء'],
        levelsLabel: 'المستوى',
        search: 'ابحث في السجلات',
        service: 'الخدمة',
        all: 'كل الخدمات',
        wrap: 'التفاف الأسطر',
        shown: 'الأسطر الظاهرة: {x}',
        none: 'لا أسطر تطابق ما اخترته. غيّر البحث أو المستويات.',
        detail: 'تفاصيل السطر',
        facts: ['الوقت', 'المستوى', 'الخدمة', 'الخادم', 'معرّف التتبع', 'الرسالة'],
        copy: 'انسخ السطر',
        only: 'اعرض هذه الخدمة فقط',
        msgs: [
          'طلب ناجح',
          'أُضيف منتج إلى السلة',
          'اكتمل الدفع',
          'فُتحت الصفحة الرئيسية',
          'أُرسل رمز التحقق',
          'حُفظت نقطة استعادة',
          'بحث ناجح',
          'استعلام بطيء في البحث',
          'تأخر النسخ إلى القاعدة الاحتياطية',
          'الطلبات تقترب من الحد المسموح',
          'إعادة محاولة عند مزوّد الرسائل',
          'رفضت بوابة الدفع الاتصال',
          'انتهت مهلة الاتصال بالفهرس',
          'خدمة المدفوعات لا تستجيب'
        ]
      },
      alerts: {
        lead: 'متى نُبلغك، وعبر أي قناة.',
        rules: 'قواعد التنبيه',
        head: ['القاعدة', 'الشرط', 'الخطورة', 'القنوات', 'مفعّلة'],
        names: [
          'استهلاك المعالج مرتفع',
          'الذاكرة توشك أن تمتلئ',
          'زمن الاستجابة بطيء',
          'معدل الأخطاء مرتفع',
          'القرص يوشك أن يمتلئ'
        ],
        when: ['المعالج أعلى من', 'الذاكرة أعلى من', 'زمن p95 أعلى من', 'الأخطاء أعلى من', 'القرص أعلى من'],
        for: 'لمدة {x}',
        edit: 'عدّل الحد: {x}',
        value: 'الحد الجديد: {x}',
        save: 'احفظ',
        range: 'اكتب رقمًا من {x} إلى {y}.',
        channels: 'قنوات الإبلاغ',
        kinds: [
          ['البريد الإلكتروني', 'ops@example.com'],
          ['قناة الفريق', '#ops-alerts'],
          ['رسائل المناوب', '0550102030'],
          ['Webhook', 'hooks.example.com/ops']
        ],
        short: ['البريد', 'الفريق', 'الرسائل', 'Webhook'],
        test: 'أرسل تجربة',
        toggle: 'تفعيل: {x}'
      },
      deploys: {
        lead: 'كل إصدار نُشر، ومن نشره، وكيف انتهى.',
        head: ['الإصدار', 'الخدمة', 'التغيير', 'بواسطة', 'الوقت', 'الحالة', 'إجراء'],
        status: { ok: 'نجح', failed: 'فشل', rolled: 'تُراجع عنه', running: 'جارٍ النشر…' },
        current: 'الحالي',
        rollback: 'ارجع إليه',
        rollbackTo: 'ارجع إلى {x}',
        changes: [
          'تسريع صفحة المنتجات',
          'إصلاح حساب ضريبة القيمة المضافة',
          'دعم الدفع بالتقسيط',
          'تحديث محرك البحث',
          'فهرس جديد لجدول الطلبات',
          'قوالب رسائل جديدة',
          'رجوع إلى {x}'
        ],
        confirm: [
          'الرجوع إلى {x}؟',
          'يُنشر الإصدار {x} على {y} بدل الإصدار الحالي {z}، ويستغرق ذلك دقيقة تقريبًا. ويمكنك النشر من جديد متى شئت.',
          'نعم، ارجع إليه'
        ]
      },
      toasts: {
        env: 'انتقلت إلى {x}',
        restarted: 'عاد {x} إلى العمل، وهو سليم',
        acked: 'استُلمت الحادثة {x}',
        resolved: 'حُلّت الحادثة {x}',
        reopened: 'أُعيد فتح الحادثة {x}',
        assigned: 'أُسندت الحادثة إلى {x}',
        posted: 'نُشر التحديث في صفحة الحالة',
        copied: 'نُسخ السطر',
        saved: 'حُفظ الحد الجديد: {x}',
        ruleOn: 'فُعّلت القاعدة: {x}',
        ruleOff: 'أُوقفت القاعدة: {x}',
        chOn: 'فُعّلت القناة: {x}',
        chOff: 'أُوقفت القناة: {x}',
        tested: 'أُرسلت رسالة تجربة إلى {x}',
        rolled: 'رجعنا إلى {x} بنجاح',
        subscribed: 'اشتركت في تحديثات صفحة الحالة',
        profile: 'فُتح ملفك الشخصي',
        oncall: 'أنتِ المناوبة هذا الأسبوع حتى الخميس',
        welcome: 'مرحبًا بعودتك'
      }
    },
    en: {
      tag: 'Operations',
      envLabel: 'Environment',
      envs: ['Production', 'Staging'],
      envNames: ['production', 'staging'],
      regions: ['All regions', 'Riyadh', 'Jeddah', 'Frankfurt'],
      nav: 'Console sections',
      sections: ['Monitor', 'Manage'],
      pages: {
        overview: 'Overview',
        servers: 'Servers',
        incidents: 'Incidents',
        logs: 'Logs',
        alerts: 'Alerts',
        deploys: 'Deploys'
      },
      me: ['Reem Alharbi', 'Site reliability engineer', 'R', 'reem@example.com'],
      people: [
        ['Reem Alharbi', 'R'],
        ['Fahad Aldosari', 'F'],
        ['Noura Alqahtani', 'N'],
        ['Majed Alghamdi', 'M']
      ],
      services: ['API gateway', 'Website', 'Payments', 'Search', 'Database', 'Notifications'],
      ago: {
        now: 'just now',
        m: {
          one: 'a minute ago',
          two: '{n} minutes ago',
          few: '{n} minutes ago',
          many: '{n} minutes ago',
          other: '{n} minutes ago'
        },
        h: {
          one: 'an hour ago',
          two: '{n} hours ago',
          few: '{n} hours ago',
          many: '{n} hours ago',
          other: '{n} hours ago'
        },
        d: { one: 'yesterday', two: '{n} days ago', few: '{n} days ago', many: '{n} days ago', other: '{n} days ago' }
      },
      dur: {
        m: { one: '1 minute', two: '{n} minutes', few: '{n} minutes', many: '{n} minutes', other: '{n} minutes' },
        h: { one: '1 hour', two: '{n} hours', few: '{n} hours', many: '{n} hours', other: '{n} hours' },
        d: { one: '1 day', two: '{n} days', few: '{n} days', many: '{n} days', other: '{n} days' }
      },
      units: { rps: 'req/s', ms: 'ms' },
      ui: {
        menu: 'Menu',
        close: 'Close',
        cancel: 'Cancel',
        notes: 'Notifications',
        markRead: 'Mark all as read',
        account: 'Your account',
        live: 'Live',
        paused: 'Paused',
        updated: 'Updated {t}',
        profile: 'Profile',
        oncall: 'On-call schedule',
        signOut: 'Sign out',
        out: ['You signed out', 'Sign in again to keep an eye on the systems.', 'Sign in again'],
        sortBy: 'Sort by {x}',
        sort: 'Sort',
        loading: 'Loading the environment…'
      },
      svc: { ok: 'Operational', degraded: 'Degraded', down: 'Down' },
      srv: { ok: 'Healthy', warn: 'Warning', down: 'Down', restarting: 'Restarting…' },
      notes: [
        'New critical incident in Payments',
        'CPU crossed the alert line on {x}',
        'Deploy of {x} succeeded',
        'The weekly uptime report is ready'
      ],
      feed: {
        title: 'Recent events',
        all: 'See incidents',
        items: [
          'Incident {x} opened: some payments fail',
          'CPU crossed the alert line on {x}',
          '{x} of the API gateway deployed',
          'Incident {x} in Notifications acknowledged',
          'Server {x} stopped responding',
          'Release candidate {x} deployed'
        ],
        user: {
          restart: 'Server {x} restarted',
          acked: 'Incident {x} acknowledged',
          resolved: 'Incident {x} resolved',
          reopened: 'Incident {x} reopened',
          rollback: 'Rolled back to {x}'
        }
      },
      overview: {
        range: 'Range',
        ranges: ['Last 15 minutes', 'Last hour', 'Last 6 hours', 'Last 24 hours'],
        since: ['15 min ago', '1 hour ago', '6 hours ago', '24 hours ago'],
        refresh: 'Auto refresh',
        refreshes: ['Off', 'Every 2 seconds', 'Every 10 seconds', 'Every 30 seconds'],
        region: 'Region',
        pause: 'Pause',
        resume: 'Resume',
        banner: {
          ok: ['All systems operational', 'No open incidents in this environment.'],
          degraded: ['Some services are degraded', 'We are on it, and the other services work.'],
          down: ['Some services are down', 'The on-call team is working on it now.'],
          lists: ['Down: {x}', 'Degraded: {x}'],
          link: 'See incidents'
        },
        stats: [
          ['Uptime, 30 days', 'Target {x}'],
          ['Error rate', 'Last 5 minutes'],
          ['Unresolved incidents', 'Critical: {x}'],
          ['Healthy servers', 'Out of {x}']
        ],
        charts: [
          ['CPU', 'Server average'],
          ['Memory', 'Server average'],
          ['Requests per second', 'All services'],
          ['Latency p95', 'API gateway']
        ],
        now: 'now',
        peak: 'Peak {x}',
        avg: 'Average {x}',
        limit: 'Alert at {x}',
        summary: '{name}: now {now}, peak {peak}, average {avg}',
        services: ['Service status', 'Uptime over 90 days'],
        ends: ['90 days ago', '30 days ago', 'Today'],
        bar: '{name} uptime over 90 days',
        day: { ok: 'No incidents', down: 'Outage of {x}', degraded: 'Slow for {x}' },
        busy: 'Busiest servers'
      },
      servers: {
        lead: 'Every server in {x}, and its load right now.',
        search: 'Search by name or address',
        filter: 'Status',
        filters: ['All', 'Healthy', 'Warning', 'Down'],
        head: ['Server', 'Region', 'CPU', 'Memory', 'Status', 'Uptime'],
        count: 'Showing {x} of {y}',
        fresh: 'Under an hour',
        none: ['No servers match your choice.', 'Try another name, or pick «All».', 'Clear the search']
      },
      server: {
        facts: ['Address', 'Region', 'Role', 'System', 'Type', 'Uptime'],
        os: 'Ubuntu 24.04 LTS',
        procs: 'Top processes',
        procHead: ['PID', 'Process', 'CPU', 'Memory'],
        noProcs: 'Nothing is running right now.',
        restart: 'Restart',
        restarting: 'Restarting…',
        steps: ['Stopping services', 'Rebooting', 'Health checks'],
        console: 'Open the console',
        downHint: 'The server is down: restart it first.',
        confirm: [
          'Restart {x}?',
          'The server stops taking requests for about a minute, then comes back by itself; the other servers take its requests meanwhile.',
          'Yes, restart'
        ]
      },
      term: {
        title: 'Console: {x}',
        label: 'Type a command, then press Enter',
        hello: 'Connected to {x}. Type help to see the commands.',
        help: 'Commands you can use:',
        cmds: [
          ['help', 'shows this list'],
          ['uptime', 'how long it has run, and the load'],
          ['df', 'disk space'],
          ['free', 'memory used and free'],
          ['clear', 'clears the screen'],
          ['exit', 'closes the console']
        ],
        unknown: 'Unknown command: {x}. Type help to see the commands.'
      },
      incidents: {
        lead: 'What is going on now, and who is on it.',
        tabs: ['Open', 'Acknowledged', 'Resolved'],
        sev: ['Critical', 'Major', 'Minor'],
        status: { open: 'Open', ack: 'Acknowledged', resolved: 'Resolved' },
        empty: 'No incidents here; all is well.',
        facts: ['Service', 'Started', 'Duration', 'On call'],
        ack: 'Acknowledge',
        resolve: 'Mark resolved',
        reopen: 'Reopen',
        preview: 'Status page preview',
        assignLabel: 'Assign to',
        assign: 'Assign',
        update: 'Post an update',
        phase: 'Stage',
        phases: ['Investigating', 'Identified', 'Monitoring'],
        text: 'The update',
        hint: 'The update shows on the public status page.',
        post: 'Post the update',
        required: 'Write the update first.',
        timeline: 'Timeline',
        events: {
          triggered: 'Opened by the alert «{x}»',
          reported: 'Opened by hand after a support report',
          notified: 'On-call notified',
          acked: 'Acknowledged',
          resolved: 'Resolved',
          reopened: 'Reopened',
          assigned: 'Assigned to {x}',
          update: 'Customer update: {x}'
        },
        titles: [
          'Some card payments fail',
          'Search results slower than usual',
          'Verification texts arrive late',
          'Replication to the Jeddah database lags',
          'Images missing on some product pages',
          'Test jobs time out',
          'The staging search server does not respond',
          'A data migration locked the orders table'
        ],
        notes: [
          'We see errors from the payment provider, and move payments to the standby server.',
          'The index is under load since the sale began; we are adding a search server.',
          'The SMS provider delays sending in some regions; we are on it with them.',
          'Replication is back to normal after restarting the replica.',
          'The missing images were uploaded again, and the cache was cleared.',
          'Long jobs need a longer timeout; we are changing the setting.',
          'The server ran out of memory; we restart it once the logs are saved.',
          'The migration was stopped, then run again in small batches.'
        ]
      },
      statusPage: {
        title: 'Status page preview',
        note: 'This is how your customers see the status page now.',
        heading: '{x} status',
        ok: 'All services are operational',
        issues: 'Some services have a problem',
        current: 'Current incidents',
        none: 'No current incidents.',
        subscribe: 'Subscribe to updates'
      },
      logs: {
        lead: 'What the services write right now, line by line.',
        pause: 'Pause the stream',
        resume: 'Resume the stream',
        levels: ['Info', 'Warnings', 'Errors'],
        levelsLabel: 'Level',
        search: 'Search the logs',
        service: 'Service',
        all: 'All services',
        wrap: 'Wrap lines',
        shown: 'Lines shown: {x}',
        none: 'No lines match your choice. Change the search or the levels.',
        detail: 'Line details',
        facts: ['Time', 'Level', 'Service', 'Server', 'Trace ID', 'Message'],
        copy: 'Copy the line',
        only: 'Show only this service',
        msgs: [
          'Request served',
          'Item added to the cart',
          'Payment captured',
          'Home page served',
          'Verification code sent',
          'Checkpoint saved',
          'Search served',
          'Slow search query',
          'Replica falling behind',
          'Requests near the rate limit',
          'Retrying at the SMS provider',
          'Payment gateway refused the connection',
          'Search index timed out',
          'Payments service not responding'
        ]
      },
      alerts: {
        lead: 'When we tell you, and through which channel.',
        rules: 'Alert rules',
        head: ['Rule', 'Condition', 'Severity', 'Channels', 'On'],
        names: ['High CPU', 'Memory almost full', 'Slow responses', 'High error rate', 'Disk almost full'],
        when: ['CPU above', 'Memory above', 'p95 latency above', 'Errors above', 'Disk above'],
        for: 'for {x}',
        edit: 'Edit the threshold: {x}',
        value: 'New threshold: {x}',
        save: 'Save',
        range: 'Type a number from {x} to {y}.',
        channels: 'Notification channels',
        kinds: [
          ['Email', 'ops@example.com'],
          ['Team channel', '#ops-alerts'],
          ['On-call texts', '0550102030'],
          ['Webhook', 'hooks.example.com/ops']
        ],
        short: ['Email', 'Team', 'Texts', 'Webhook'],
        test: 'Send a test',
        toggle: 'On: {x}'
      },
      deploys: {
        lead: 'Every version shipped, who shipped it, and how it ended.',
        head: ['Version', 'Service', 'Change', 'By', 'When', 'Status', 'Action'],
        status: { ok: 'Succeeded', failed: 'Failed', rolled: 'Rolled back', running: 'Deploying…' },
        current: 'Live',
        rollback: 'Roll back',
        rollbackTo: 'Roll back to {x}',
        changes: [
          'Faster product pages',
          'Fix the VAT calculation',
          'Pay in instalments',
          'Search engine update',
          'New index on the orders table',
          'New message templates',
          'Roll back to {x}'
        ],
        confirm: [
          'Roll back to {x}?',
          'Version {x} of {y} replaces the live version {z}; it takes about a minute. You can deploy again at any time.',
          'Yes, roll back'
        ]
      },
      toasts: {
        env: 'Switched to {x}',
        restarted: '{x} is back up and healthy',
        acked: 'Incident {x} acknowledged',
        resolved: 'Incident {x} resolved',
        reopened: 'Incident {x} reopened',
        assigned: 'The incident is assigned to {x}',
        posted: 'The update is on the status page',
        copied: 'Line copied',
        saved: 'New threshold saved: {x}',
        ruleOn: 'Rule on: {x}',
        ruleOff: 'Rule off: {x}',
        chOn: 'Channel on: {x}',
        chOff: 'Channel off: {x}',
        tested: 'A test message went to {x}',
        rolled: 'Rolled back to {x}',
        subscribed: 'You are subscribed to the status page',
        profile: 'Your profile is open',
        oncall: 'You are on call this week, until Thursday',
        welcome: 'Welcome back'
      }
    }
  };

  var CSS = [
    // Plain keys and fields take the scene's look; the recipe button keeps its own (low specificity on purpose).
    ':where(.sv-app, .sc-layer, .sv-out) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.sv-app, .sc-layer, .sv-out) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.sv-app, .sc-layer, .sv-out) :where(:disabled, [aria-disabled="true"]) { cursor: not-allowed; opacity: 0.5; }',
    ':where(.sv-app, .sc-layer, .sv-out) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.sv-app { display: grid; grid-template-rows: auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr); min-block-size: 38rem; }',
    '.sv-mono, .sv-host, .sv-logbox, .sv-term, .sv-ver, .sv-id, .sv-ip { font-family: ' + MONO + '; }',
    '.sv-num { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    // The header.
    '.sv-head { position: sticky; inset-block-start: 0; z-index: 12; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-4); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }',
    '.sv-head > .sv-menu { display: none; }',
    '.sv-brand { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; }',
    '.sv-brand > span:nth-child(2) { overflow-wrap: anywhere; }',
    '.sv-mark { display: grid; place-items: center; flex: none; inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sv-mark::after { content: ""; inline-size: 0.6rem; block-size: 0.6rem; border-radius: 50%; border: 2px solid var(--color-on-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-on-primary) 30%, transparent); }',
    '.sv-tag { padding-inline: var(--space-2); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-family: var(--font-body); font-size: var(--sc-small); font-weight: 400; white-space: nowrap; }',
    '.sv-envs { display: inline-flex; gap: 2px; padding: 2px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sv-envs > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.sv-envs > button:hover { color: var(--color-on-surface); }',
    '.sv-envs > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-surface); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sv-envdot { flex: none; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-info); }',
    '.sv-envs > button[data-env="0"] .sv-envdot { background: var(--color-danger); }',
    '.sv-tools { position: relative; display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.sv-live { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); white-space: nowrap; }',
    '.sv-pulse { flex: none; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-success); animation: sv-pulse 1.6s ease-out infinite; }',
    '.sv-live[data-on="false"] .sv-pulse { background: var(--color-muted-text); animation: none; }',
    '.sv-live > .hw-live { font-size: inherit; }',
    '@keyframes sv-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-success) 55%, transparent); } 80%, 100% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--color-success) 0%, transparent); } }',
    '.sv-iconbtn { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.1rem; block-size: 2.1rem; color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.15s, color 0.15s; }',
    '.sv-iconbtn:hover, .sv-iconbtn[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-background)); }',
    '.sv-badge { position: absolute; inset-block-start: -6px; inset-inline-end: -6px; min-inline-size: 1.15rem; padding-inline: 3px; color: var(--color-background); background: var(--color-danger); border: 2px solid var(--color-surface); border-radius: var(--radius-full); font-size: 0.68rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    '.sv-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 15%, var(--color-background)); font-size: var(--sc-small); font-weight: 700; }',
    '.sv-avatar[data-size="sm"] { inline-size: 1.5rem; block-size: 1.5rem; font-size: 0.7rem; }',
    '.sv-me-btn { display: inline-flex; border-radius: var(--radius-full); }',
    // Menus under the header keys.
    '.sv-pop { position: absolute; z-index: 5; inset-block-start: calc(100% + var(--space-2)); inset-inline-end: 0; display: grid; gap: 2px; inline-size: min(20rem, 88cqi); max-block-size: max(12rem, calc(var(--sc-view) - 5rem)); overflow-y: auto; padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sv-drop 0.16s ease-out; }',
    '@keyframes sv-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '.sv-pop-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.sv-pop-head button { color: var(--color-accent-text); font-weight: 700; }',
    '.sv-pop-item { display: flex; align-items: start; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-sm); transition: background-color 0.15s; }',
    '.sv-pop-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sv-pop-item > span:last-child, .sv-pop-who > span:last-child { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sv-pop-item small, .sv-pop-who small { color: var(--color-muted-text); }',
    '.sv-unread { flex: none; inline-size: 0.5rem; block-size: 0.5rem; margin-block-start: 0.45em; border-radius: 50%; background: var(--color-primary); }',
    '.sv-pop-item[data-read="true"] .sv-unread { background: transparent; }',
    '.sv-pop hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.sv-pop-who { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); }',
    '.sv-pop-item[data-tone="danger"] { color: var(--color-danger); font-weight: 700; }',
    // The side menu and the main column.
    '.sv-body { display: grid; grid-template-columns: 11rem minmax(0, 1fr); min-inline-size: 0; }',
    '.sv-nav { display: grid; align-content: start; gap: 2px; padding-block: var(--space-3); padding-inline: var(--space-2); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.sv-nav > small { margin-block: var(--space-2) var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: 0.7rem; font-weight: 700; }',
    '.sv-nav > small:first-child { margin-block-start: 0; }',
    '.sv-nav-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: 6px; padding-inline: var(--space-2); color: var(--color-muted-text); border-inline-start: 2px solid transparent; border-radius: var(--radius-sm); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.sv-nav-item > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sv-nav-item:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sv-nav-item[aria-current="page"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-primary) 11%, transparent); border-inline-start-color: var(--color-primary); font-weight: 700; }',
    '.sv-count { padding-inline: 6px; color: var(--color-background); background: var(--color-danger); border-radius: var(--radius-full); font-size: 0.7rem; font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.sv-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); min-inline-size: 0; }',
    '.sv-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.sv-top > div:first-child { display: grid; gap: 2px; min-inline-size: 0; }',
    '.sv-top h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.2; }',
    '.sv-top p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sv-controls { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-2); }',
    '.sv-ctl { display: grid; gap: 2px; min-inline-size: 0; color: var(--color-muted-text); font-size: 0.75rem; font-weight: 700; }',
    '.sv-select, .sv-input { min-inline-size: 0; max-inline-size: 100%; padding-block: 5px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); font-size: var(--sc-small); font-weight: 400; transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sv-input:focus, .sv-select:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 22%, transparent); }',
    '.sv-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.sv-input { inline-size: 100%; min-block-size: 4.5em; resize: vertical; font-size: var(--sc-body); }',
    '.sv-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: 5px; padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); font-size: var(--sc-small); font-weight: 700; line-height: 1.4; transition: background-color 0.15s, transform 0.15s; }',
    '.sv-alt:hover { background: var(--color-surface); }',
    '.sv-alt:active { transform: translateY(1px); }',
    '.sv-alt[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-background)); border-color: var(--color-primary); }',
    '.sv-alt[data-tone="danger"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-background)); }',
    '.sv-alt .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sv-pausei { display: inline-block; flex: none; inline-size: 0.62em; block-size: 0.75em; border-inline: 0.22em solid currentColor; }',
    '.sv-link { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    // The status banner and the numbers.
    '.sv-banner { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); animation: sv-rise 0.3s ease-out both; }',
    '.sv-banner[data-tone="ok"] { background: color-mix(in srgb, var(--color-success) 9%, var(--color-background)); border-color: color-mix(in srgb, var(--color-success) 45%, var(--color-background)); }',
    '.sv-banner[data-tone="degraded"] { background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); border-color: color-mix(in srgb, var(--color-warning) 45%, var(--color-background)); }',
    '.sv-banner[data-tone="down"] { background: color-mix(in srgb, var(--color-danger) 9%, var(--color-background)); border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-background)); }',
    '.sv-banner-icon { display: grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; color: var(--color-background); background: var(--color-success); border-radius: 50%; }',
    '.sv-banner[data-tone="degraded"] .sv-banner-icon { background: var(--color-warning); }',
    '.sv-banner[data-tone="down"] .sv-banner-icon { background: var(--color-danger); }',
    '.sv-banner-icon .hw-icon { inline-size: 1.1rem; block-size: 1.1rem; padding: 0; color: inherit; background: none; border: 0; border-radius: 0; }',
    '.sv-banner > div { display: grid; gap: 2px; flex: 1 1 14rem; min-inline-size: 0; }',
    '.sv-banner small { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    // The numbers of the hour are the identity's number cards (ctx.kpi); how each stands is a dot by its label (with
    // the words under the number), the number itself stays in the text color.
    '.sv-stat { animation: sv-rise 0.3s ease-out both; }',
    '.sv-stat .hw-kpi-delta { font-weight: 400; }',
    '.sv-stat small { font-size: 0.75rem; }',
    '.sv-stat[data-tone] .hw-kpi-label::before { content: ""; display: inline-block; inline-size: 0.5rem; block-size: 0.5rem; margin-inline-end: 6px; border-radius: 50%; background: var(--color-success); vertical-align: 0.05em; }',
    '.sv-stat[data-tone="danger"] .hw-kpi-label::before { background: var(--color-danger); }',
    '.sv-stat[data-tone="warn"] .hw-kpi-label::before { background: var(--color-warning); }',
    // Panels.
    '.sv-panel { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); padding: var(--space-3); min-inline-size: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); animation: sv-rise 0.32s ease-out both; }',
    '@keyframes sv-rise { from { opacity: 0; transform: translateY(6px); } }',
    '.sv-stats > :nth-child(2), .sv-charts > :nth-child(2) { animation-delay: 0.04s; }',
    '.sv-stats > :nth-child(3), .sv-charts > :nth-child(3) { animation-delay: 0.08s; }',
    '.sv-stats > :nth-child(4), .sv-charts > :nth-child(4) { animation-delay: 0.12s; }',
    '.sv-panel-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-3); }',
    '.sv-panel-head h3 { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.scene[lang="en"] .sv-panel-head h3 { text-transform: uppercase; letter-spacing: 0.05em; }',
    '.sv-panel-head small { color: var(--color-muted-text); font-size: 0.75rem; }',
    // The live charts.
    '.sv-charts, .sv-duo { display: grid; gap: var(--space-3); grid-template-columns: minmax(0, 1fr); }',
    '.sv-value { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px var(--space-2); }',
    '.sv-value strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.sv-value > span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sv-value small { margin-inline-start: auto; color: var(--color-muted-text); font-size: 0.75rem; font-variant-numeric: tabular-nums; }',
    '.sv-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px var(--space-2); }',
    '.sv-yaxis { display: grid; align-content: space-between; block-size: 6.5rem; color: var(--color-muted-text); font-size: 0.68rem; line-height: 1; text-align: end; font-variant-numeric: tabular-nums; }',
    // A full grid draws the quarters across the time too.
    '.sv-canvas { position: relative; block-size: 6.5rem; min-inline-size: 0; border-block-end: 1px solid var(--color-control-border); background: linear-gradient(90deg, var(--chart-grid-x) 1px, transparent 1px) 0 0 / 25% 100%; }',
    '.sv-svg { display: block; inline-size: 100%; block-size: 100%; overflow: hidden; }',
    '.scene[dir="rtl"] .sv-svg { transform: scaleX(-1); }',
    '.sv-gridline { stroke: var(--chart-grid); stroke-width: 1; stroke-dasharray: 2 3; vector-effect: non-scaling-stroke; }',
    '.sv-line { fill: none; stroke: var(--color-chart-1); stroke-width: var(--chart-stroke); stroke-linejoin: round; vector-effect: non-scaling-stroke; }',
    '.sv-area { fill: var(--color-chart-1); fill-opacity: var(--chart-area); stroke: none; }',
    '[data-metric="mem"] .sv-line { stroke: var(--color-chart-2); }',
    '[data-metric="mem"] .sv-area { fill: var(--color-chart-2); }',
    '[data-metric="rps"] .sv-line { stroke: var(--color-chart-3); }',
    '[data-metric="rps"] .sv-area { fill: var(--color-chart-3); }',
    '[data-metric="p95"] .sv-line { stroke: var(--color-chart-4); }',
    '[data-metric="p95"] .sv-area { fill: var(--color-chart-4); }',
    '.sv-limit { stroke: var(--color-danger); stroke-width: 1; stroke-dasharray: 5 4; vector-effect: non-scaling-stroke; }',
    '.sv-slide { transition: transform 0.45s ease-out; }',
    '.sv-limit-tag { position: absolute; inset-inline-end: 0; transform: translateY(-100%); padding-inline: 4px; color: var(--color-danger); background: color-mix(in srgb, var(--color-surface) 82%, transparent); font-size: 0.66rem; font-weight: 700; line-height: 1.35; pointer-events: none; }',
    '.sv-limit-tag[data-off="true"] { inset-block-start: 0; transform: none; }',
    '.sv-xaxis { display: flex; justify-content: space-between; gap: var(--space-2); grid-column: 2; color: var(--color-muted-text); font-size: 0.68rem; }',
    '.sv-guide { position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 1px; background: var(--color-control-border); opacity: 0; pointer-events: none; }',
    '.sv-readout { position: absolute; inset-block-start: 2px; inset-inline-start: 0; padding-inline: 6px; color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-sm); font-size: 0.72rem; line-height: 1.5; white-space: nowrap; font-variant-numeric: tabular-nums; opacity: 0; pointer-events: none; transition: opacity 0.12s; }',
    '.sv-guide[data-show="true"], .sv-readout[data-show="true"] { opacity: 1; }',
    // The services and their 90 days.
    '.sv-services { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sv-svc { display: grid; grid-template-columns: minmax(7rem, 10rem) minmax(0, 1fr) 4.5rem; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); }',
    '.sv-svc + .sv-svc { border-block-start: 1px solid var(--color-border); }',
    '.sv-svc-name { display: grid; gap: 2px; min-inline-size: 0; font-size: var(--sc-small); }',
    '.sv-svc-name strong { overflow-wrap: anywhere; }',
    '.sv-state { display: inline-flex; align-items: center; gap: 6px; font-size: var(--sc-small); font-weight: 700; white-space: nowrap; }',
    '.sv-state::before { content: ""; flex: none; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: currentColor; }',
    '.sv-state[data-tone="ok"] { color: var(--color-success); }',
    '.sv-state[data-tone="degraded"] { color: var(--color-warning); }',
    '.sv-state[data-tone="down"] { color: var(--color-danger); }',
    '.sv-bar-wrap { position: relative; display: grid; gap: 3px; min-inline-size: 0; }',
    '.sv-bar { display: flex; gap: 1px; block-size: 1.5rem; border-radius: 2px; }',
    '.sv-bar > span { flex: 1 1 0; min-inline-size: 0; border-radius: 1px; background: var(--color-success); opacity: 0.78; transition: opacity 0.15s, transform 0.15s; }',
    '.sv-bar > span[data-tone="degraded"] { background: var(--color-warning); opacity: 1; }',
    '.sv-bar > span[data-tone="down"] { background: var(--color-danger); opacity: 1; }',
    '.sv-bar > span[data-on="true"] { opacity: 1; transform: scaleY(1.18); }',
    '.sv-ends { display: flex; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: 0.66rem; }',
    '.sv-ends > span:nth-child(2) { display: none; }',
    '.sv-tip { position: absolute; z-index: 3; inset-block-end: calc(100% + 4px); inset-inline-start: 0; inline-size: max-content; max-inline-size: 100%; padding-block: 2px; padding-inline: var(--space-2); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-sm); box-shadow: var(--shadow-md); font-size: 0.75rem; line-height: 1.5; opacity: 0; pointer-events: none; transition: opacity 0.12s; }',
    '.sv-tip[data-show="true"] { opacity: 1; }',
    '.sv-up { font-family: var(--font-numerals); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; text-align: end; }',
    // Lists in panels.
    '.sv-feed { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sv-feed > li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: baseline; gap: var(--space-2); }',
    '.sv-feed > li > span:nth-child(2) { overflow-wrap: anywhere; }',
    '.sv-feed small { color: var(--color-muted-text); white-space: nowrap; }',
    '.sv-feed > li[data-new="true"] { animation: sv-rise 0.3s ease-out; }',
    '.sv-tone { flex: none; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-info); }',
    '.sv-tone[data-tone="ok"] { background: var(--color-success); }',
    '.sv-tone[data-tone="warn"] { background: var(--color-warning); }',
    '.sv-tone[data-tone="down"] { background: var(--color-danger); }',
    '.sv-busy { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sv-busy > li { display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr); align-items: center; gap: var(--space-3); }',
    '.sv-host { color: var(--color-accent-text); font-weight: 700; text-align: start; overflow-wrap: anywhere; }',
    'button.sv-host:hover { text-decoration: underline; }',
    '.sv-mini { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sv-mini > span { flex: 1 1 3rem; min-inline-size: 2rem; block-size: 0.4rem; overflow: hidden; background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); border-radius: var(--radius-full); }',
    '.sv-mini > span > span { display: block; block-size: 100%; background: var(--color-primary); border-radius: inherit; transition: inline-size 0.45s ease-out, background-color 0.3s; }',
    '.sv-mini[data-tone="warn"] > span > span { background: var(--color-warning); }',
    '.sv-mini[data-tone="down"] > span > span { background: var(--color-danger); }',
    '.sv-mini > b { flex: none; min-inline-size: 3.2em; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; text-align: end; }',
    // Filters, segments, tabs, chips, switches.
    '.sv-filters { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sv-search { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; padding-inline: var(--space-2); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sv-search:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 22%, transparent); }',
    '.sv-search input { flex: 1; min-inline-size: 0; padding-block: 6px; background: none; border: 0; outline: none; font-size: var(--sc-small); }',
    '.sv-search input::placeholder { color: var(--color-muted-text); }',
    '.sv-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 2px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-sm); }',
    '.sv-seg > button { display: inline-flex; align-items: center; gap: 4px; padding-block: 2px; padding-inline: var(--space-2); color: var(--color-muted-text); border-radius: 3px; font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.sv-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-surface); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sv-seg > button > b { font-family: var(--font-numerals); font-weight: 400; font-variant-numeric: tabular-nums; opacity: 0.8; }',
    '.sv-sort-pick { display: none; }',
    '.sv-count-line { margin: 0; color: var(--color-muted-text); font-size: 0.75rem; }',
    '.sv-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sv-tabs > button { display: inline-flex; align-items: center; gap: 6px; padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; transition: color 0.15s, border-color 0.15s; }',
    '.sv-tabs > button:hover { color: var(--color-on-surface); }',
    '.sv-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.sv-tabs > button > b { min-inline-size: 1.5em; padding-inline: 5px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; text-align: center; }',
    '.sv-chips { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.sv-chip { display: inline-flex; align-items: center; gap: 6px; padding-block: 2px; padding-inline: var(--space-2); color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s, border-color 0.15s; }',
    '.sv-chip::before { content: ""; flex: none; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-info); }',
    '.sv-chip[data-level="warn"]::before { background: var(--color-warning); }',
    '.sv-chip[data-level="error"]::before { background: var(--color-danger); }',
    '.sv-chip[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); border-color: var(--color-control-border); font-weight: 700; }',
    '.sv-chip[aria-pressed="false"] { text-decoration: line-through; }',
    '.sv-chip > b { font-family: var(--font-numerals); font-weight: 400; font-variant-numeric: tabular-nums; }',
    '.sv-switch-row { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.sv-switch { position: relative; flex: none; inline-size: 2.4em; block-size: 1.4em; background: var(--color-control-border); border-radius: var(--radius-full); transition: background-color 0.2s; }',
    '.sv-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1em; block-size: 1em; background: var(--color-background); border-radius: 50%; box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s; }',
    '.sv-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.sv-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.2em); }',
    // Tables (cards on a narrow preview), pills, badges.
    '.sv-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.sv-table th, .sv-table td { padding-block: 6px; padding-inline: var(--space-2); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); }',
    '.sv-table td { overflow-wrap: anywhere; }',
    '.sv-table thead th { color: var(--color-muted-text); font-size: 0.75rem; font-weight: 700; white-space: nowrap; }',
    '.sv-table th button { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; }',
    '.sv-table th button .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; transform: rotate(90deg); opacity: 0.35; }',
    '.scene[dir="rtl"] .sv-table th button .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sv-table th[aria-sort] button .hw-icon { opacity: 1; }',
    '.sv-table th[aria-sort="ascending"] button .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .sv-table th[aria-sort="ascending"] button .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.sv-table tbody tr[data-row] { cursor: pointer; transition: background-color 0.15s; }',
    '.sv-table tbody tr[data-row]:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.sv-table tbody tr[data-row="restarting"] { background: color-mix(in srgb, var(--color-info) 7%, transparent); }',
    '.sv-pill { display: inline-flex; align-items: center; gap: 5px; inline-size: max-content; max-inline-size: 100%; padding-inline: var(--space-2); color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-background)); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; line-height: 1.6; white-space: nowrap; }',
    '.sv-pill::before { content: ""; flex: none; inline-size: 0.45rem; block-size: 0.45rem; border-radius: 50%; background: currentColor; }',
    '.sv-pill[data-tone="ok"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sv-pill[data-tone="warn"], .sv-pill[data-tone="ack"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.sv-pill[data-tone="down"], .sv-pill[data-tone="failed"], .sv-pill[data-tone="open"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 11%, var(--color-background)); }',
    '.sv-pill[data-tone="restarting"], .sv-pill[data-tone="running"], .sv-pill[data-tone="info"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sv-pill[data-tone="resolved"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sv-pill[data-tone="restarting"]::before, .sv-pill[data-tone="running"]::before { inline-size: 0.6rem; block-size: 0.6rem; background: none; border: 2px solid currentColor; border-block-start-color: transparent; animation: sv-spin 0.8s linear infinite; }',
    '@keyframes sv-spin { to { transform: rotate(360deg); } }',
    '.sv-sev { display: inline-flex; align-items: center; gap: 4px; inline-size: max-content; padding-inline: 6px; border: 1px solid transparent; border-radius: var(--radius-sm); font-size: 0.75rem; font-weight: 700; line-height: 1.6; white-space: nowrap; }',
    '.sv-sev > b { font-family: ' + MONO + '; }',
    '.sv-sev[data-sev="0"] { color: var(--color-background); background: var(--color-danger); border-color: var(--color-danger); }',
    '.sv-sev[data-sev="1"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); border-color: color-mix(in srgb, var(--color-warning) 45%, var(--color-background)); }',
    '.sv-sev[data-sev="2"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 10%, var(--color-background)); border-color: color-mix(in srgb, var(--color-info) 40%, var(--color-background)); }',
    '.sv-current { display: inline-block; margin-inline-start: var(--space-1); padding-inline: 6px; color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); font-family: var(--font-body); font-size: 0.7rem; font-weight: 700; vertical-align: 0.1em; }',
    '.sv-who { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sv-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-5); color: var(--color-muted-text); font-size: var(--sc-small); text-align: center; }',
    '.sv-empty > strong { color: var(--color-on-surface); }',
    // Incidents.
    '.sv-inc { display: grid; gap: var(--space-3); grid-template-columns: minmax(0, 1fr); align-items: start; }',
    '.sv-inc-list { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sv-inc-item { display: grid; gap: var(--space-1); inline-size: 100%; padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); text-align: start; transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s; }',
    '.sv-inc-item:hover { border-color: var(--color-control-border); box-shadow: var(--shadow-sm); transform: translateY(-1px); }',
    '.sv-inc-item[aria-current="true"] { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }',
    '.sv-inc-item > span { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); }',
    '.sv-inc-item strong { font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.sv-inc-item small { color: var(--color-muted-text); font-size: 0.75rem; }',
    '.sv-id { color: var(--color-muted-text); font-size: 0.75rem; }',
    '.sv-detail-head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sv-detail h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; overflow-wrap: anywhere; }',
    '.sv-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); gap: var(--space-2); margin: 0; font-size: var(--sc-small); }',
    '.sv-facts > div { display: grid; align-content: start; gap: 2px; min-inline-size: 0; padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-sm); }',
    '.sv-facts dt { color: var(--color-muted-text); font-size: 0.72rem; }',
    '.sv-facts dd { margin: 0; font-weight: 700; overflow-wrap: anywhere; }',
    '.sv-code-line { display: block; font-weight: 400; }',
    '.sv-actions { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-2); }',
    '.sv-field { display: grid; gap: 4px; min-inline-size: 0; font-size: var(--sc-small); }',
    '.sv-field > label { font-weight: 700; }',
    '.sv-grow { flex: 1 1 12rem; }',
    '.sv-error { color: var(--color-danger); font-size: var(--sc-small); }',
    '.sv-hint { margin: 0; color: var(--color-muted-text); font-size: 0.75rem; }',
    '.sv-sub { margin: 0; color: var(--color-muted-text); font-size: 0.75rem; font-weight: 700; }',
    '.sv-steps { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sv-steps > li { position: relative; display: grid; gap: 2px; padding-block-end: var(--space-3); padding-inline-start: 1.4rem; overflow-wrap: anywhere; }',
    '.sv-steps > li::before { content: ""; position: absolute; z-index: 1; inset-inline-start: 0; inset-block-start: 0.35em; inline-size: 0.7rem; block-size: 0.7rem; background: var(--color-surface); border: 2px solid var(--color-control-border); border-radius: 50%; }',
    '.sv-steps > li:not(:last-child)::after { content: ""; position: absolute; inset-inline-start: calc(0.35rem - 1px); inset-block: 1.2em 0; inline-size: 2px; background: var(--color-border); }',
    '.sv-steps > li[data-tone="down"]::before { background: var(--color-danger); border-color: var(--color-danger); }',
    '.sv-steps > li[data-tone="ok"]::before { background: var(--color-success); border-color: var(--color-success); }',
    '.sv-steps > li[data-tone="warn"]::before { background: var(--color-warning); border-color: var(--color-warning); }',
    '.sv-steps > li[data-tone="info"]::before { border-color: var(--color-info); }',
    '.sv-steps > li[data-new="true"] { animation: sv-rise 0.3s ease-out; }',
    '.sv-steps small { color: var(--color-muted-text); font-size: 0.72rem; }',
    '.sv-quote { margin: 0; padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-background); border-inline-start: 3px solid var(--color-primary); border-radius: var(--radius-sm); overflow-wrap: anywhere; }',
    // Logs.
    '.sv-logbox { block-size: max(15rem, calc(var(--sc-view) - 16rem)); overflow-y: auto; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.78rem; }',
    '.sv-logline { display: grid; grid-template-columns: auto auto 4.8rem minmax(0, 1fr); align-items: baseline; gap: var(--space-2); inline-size: 100%; padding-block: 3px; padding-inline: var(--space-2); border-block-end: 1px solid color-mix(in srgb, var(--color-border) 55%, transparent); text-align: start; transition: background-color 0.15s; }',
    '.sv-logline:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sv-logline[data-level="error"] { background: color-mix(in srgb, var(--color-danger) 7%, transparent); }',
    '.sv-logline[data-level="warn"] { background: color-mix(in srgb, var(--color-warning) 6%, transparent); }',
    '.sv-logline[data-new="true"] { animation: sv-flash 0.9s ease-out; }',
    '@keyframes sv-flash { from { background-color: color-mix(in srgb, var(--color-primary) 20%, transparent); } }',
    '.sv-logtime { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.sv-lvl { font-weight: 700; color: var(--color-info); }',
    '[data-level="warn"] > .sv-lvl { color: var(--color-warning); }',
    '[data-level="error"] > .sv-lvl { color: var(--color-danger); }',
    '.sv-logsvc { color: var(--color-accent-text); overflow-wrap: anywhere; }',
    '.sv-logmsg { display: -webkit-box; min-inline-size: 0; overflow: hidden; overflow-wrap: anywhere; -webkit-box-orient: vertical; -webkit-line-clamp: 1; }',
    '.sv-logbox[data-wrap="true"] .sv-logmsg { display: block; -webkit-line-clamp: none; }',
    '.sv-logmsg > span:first-child { font-family: var(--font-body); }',
    '.sv-tech { color: var(--color-muted-text); }',
    '.sv-app mark, .sc-layer mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 35%, transparent); border-radius: 2px; }',
    '.sv-code { margin: 0; padding: var(--space-3); color: var(--color-on-surface); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-family: ' +
      MONO +
      '; font-size: 0.75rem; white-space: pre-wrap; overflow-wrap: anywhere; }',
    // Alerts and deploys.
    '.sv-rule-name { display: grid; gap: 2px; min-inline-size: 0; }',
    '.sv-cond { display: flex; flex-wrap: wrap; align-items: center; gap: 4px var(--space-1); }',
    '.sv-limit-btn { display: inline-flex; padding-inline: 4px; color: var(--color-accent-text); border-block-end: 1px dashed var(--color-accent-text); border-radius: var(--radius-sm); font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; transition: background-color 0.15s; }',
    '.sv-limit-btn:hover { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sv-edit { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; }',
    '.sv-edit .sv-input { inline-size: 5.5rem; }',
    '.sv-edit .sv-iconbtn { inline-size: 1.85rem; block-size: 1.85rem; }',
    '.sv-cond .sv-error { flex-basis: 100%; }',
    '.sv-tags { display: flex; flex-wrap: wrap; gap: 4px; }',
    '.sv-tags > span { padding-inline: 6px; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.72rem; }',
    '.sv-tags > span[data-off="true"] { text-decoration: line-through; opacity: 0.6; }',
    '.sv-table tr[data-off="true"] .sv-rule-name, .sv-table tr[data-off="true"] .sv-cond { opacity: 0.55; }',
    '.sv-channels { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); margin: 0; padding: 0; list-style: none; }',
    '.sv-channel { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sv-channel:hover { border-color: var(--color-control-border); box-shadow: var(--shadow-sm); }',
    '.sv-channel > span:nth-child(2) { display: grid; min-inline-size: 0; }',
    '.sv-channel small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sv-channel > .sv-alt { grid-column: 2 / -1; justify-self: start; }',
    '.sv-chicon { display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); border-radius: var(--radius-sm); font-family: ' +
      MONO +
      '; font-weight: 700; }',
    '.sv-ver { font-weight: 700; }',
    '.sv-table tr[data-new="true"] { animation: sv-flash 1.2s ease-out; }',
    // The loading skeleton (after an environment switch).
    '.sv-skel { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.sv-skel > span { display: block; block-size: 6.5rem; background: linear-gradient(90deg, var(--color-surface) 25%, color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)) 50%, var(--color-surface) 75%); background-size: 200% 100%; border: 1px solid var(--color-border); border-radius: var(--radius-md); animation: sv-shimmer 1.1s linear infinite; }',
    '.sv-skel > span:first-child { grid-column: 1 / -1; block-size: 3.5rem; }',
    '@keyframes sv-shimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    // Overlays (in the scene's layer): veil, side panel, dialogs, the console, toasts, the drawer.
    '.sv-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: sv-fade 0.18s ease-out; }',
    '@keyframes sv-fade { from { opacity: 0; } }',
    '@keyframes sv-in-plus { from { opacity: 0; transform: translateX(24px); } }',
    '@keyframes sv-in-minus { from { opacity: 0; transform: translateX(-24px); } }',
    '.sv-side { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(28rem, 100%); background: var(--color-background); border-inline-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); animation: sv-in-plus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sv-side { animation-name: sv-in-minus; }',
    '.sv-side-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sv-side-bar > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sv-side-bar h3 { margin: 0; font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sv-side-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.sv-side-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-3); padding-inline: var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }',
    '.sv-minis { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.sv-minis .sv-panel { gap: var(--space-2); padding: var(--space-2); }',
    '.sv-minis .sv-value strong { font-size: var(--sc-h3); }',
    '.sv-minis .sv-yaxis, .sv-minis .sv-canvas { block-size: 4.5rem; }',
    '.sv-progress { display: grid; gap: var(--space-2); padding: var(--space-3); background: color-mix(in srgb, var(--color-info) 8%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-info) 40%, var(--color-background)); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sv-progress > span { display: block; block-size: 0.35rem; overflow: hidden; background: color-mix(in srgb, var(--color-info) 18%, transparent); border-radius: var(--radius-full); }',
    '.sv-progress > span > span { display: block; block-size: 100%; inline-size: 100%; background: var(--color-info); border-radius: inherit; animation: sv-grow 2.4s linear both; }',
    '@keyframes sv-grow { from { inline-size: 0; } }',
    '.sv-progress ol { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); margin: 0; padding: 0; list-style: none; color: var(--color-muted-text); font-size: 0.75rem; }',
    '.sv-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.sv-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(28rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: sv-pop 0.2s ease-out; }',
    '.sv-modal[data-size="wide"] { inline-size: min(36rem, 100%); }',
    '@keyframes sv-pop { from { opacity: 0; transform: scale(0.97); } }',
    '.sv-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.sv-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sv-modal p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.sv-modal-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.sv-danger { padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-danger); border-radius: var(--radius-md); font-weight: 700; transition: background-color 0.15s; }',
    '.sv-danger:hover { background: color-mix(in srgb, var(--color-danger) 86%, var(--color-on-surface)); }',
    '.sv-term { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(40rem, 100%); block-size: min(25rem, 100%); overflow: hidden; color: var(--color-neutral-100); background: var(--color-neutral-950); border: 1px solid var(--color-neutral-800); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: 0.8rem; animation: sv-pop 0.2s ease-out; }',
    '.sv-term-bar { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-neutral-900); border-block-end: 1px solid var(--color-neutral-800); }',
    '.sv-term-bar h3 { flex: 1; min-inline-size: 0; margin: 0; font-size: inherit; font-weight: 700; overflow-wrap: anywhere; }',
    '.sv-lights { display: flex; gap: 5px; }',
    '.sv-lights > span { inline-size: 0.6rem; block-size: 0.6rem; background: var(--color-neutral-700); border-radius: 50%; }',
    '.sv-term .sv-iconbtn { inline-size: 1.8rem; block-size: 1.8rem; color: var(--color-neutral-300); background: transparent; border-color: var(--color-neutral-700); }',
    '.sv-term .sv-iconbtn:hover { color: var(--color-neutral-50); background: var(--color-neutral-800); }',
    '.sv-term-out { display: grid; align-content: start; gap: 1px; padding: var(--space-3); overflow-y: auto; line-height: 1.5; }',
    '.sv-term-out > p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }',
    '.sv-term-out > p[data-kind="cmd"] { color: var(--color-neutral-50); font-weight: 700; }',
    '.sv-term-out > p[data-kind="muted"] { color: var(--color-neutral-400); }',
    '.sv-term-out > p[data-kind="err"] { color: color-mix(in srgb, var(--color-danger) 45%, var(--color-neutral-50)); }',
    '.sv-say { font-family: var(--font-body); }',
    '.sv-prompt { color: color-mix(in srgb, var(--color-success) 45%, var(--color-neutral-50)); }',
    '.sv-term-in { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-block-start: 1px solid var(--color-neutral-800); }',
    '.sv-term-in input { flex: 1; min-inline-size: 0; padding-block: 4px; color: var(--color-neutral-50); background: transparent; border: 0; outline: none; caret-color: var(--color-neutral-50); }',
    '.sv-term-in input::placeholder { color: var(--color-neutral-500); }',
    '.sv-term :focus-visible { outline-color: var(--color-neutral-300); }',
    '.sv-page { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sv-page > h4:not(.sv-sub) { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sv-page .sv-banner { padding-block: var(--space-2); padding-inline: var(--space-3); animation: none; }',
    '.sv-page-svc { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sv-page-svc > li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px var(--space-2); }',
    '.sv-page-svc .sv-bar-wrap { grid-column: 1 / -1; }',
    '.sv-page-svc .sv-bar { block-size: 0.9rem; }',
    '.sv-toasts { display: flex; align-items: end; justify-content: center; padding: var(--space-4); pointer-events: none; }',
    '.sv-toast { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); pointer-events: auto; animation: sv-toast 0.22s ease-out; }',
    '.sv-toast .hw-icon { padding: 0; color: inherit; background: none; border: 0; }',
    '@keyframes sv-toast { from { opacity: 0; transform: translateY(8px); } }',
    '.sv-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; align-content: start; gap: 2px; inline-size: min(17rem, 85%); padding: var(--space-3); background: var(--color-surface); box-shadow: var(--shadow-lg); overflow-y: auto; animation: sv-in-minus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sv-drawer { animation-name: sv-in-plus; }',
    '.sv-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); margin-block-end: var(--space-2); }',
    '.sv-drawer > small { margin-block: var(--space-2) var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: 0.7rem; font-weight: 700; }',
    // Signed out.
    '.sv-out { display: grid; place-items: center; min-block-size: 30rem; padding-block: var(--space-5); padding-inline: var(--space-3); background: var(--color-surface); }',
    '.sv-out-card { display: grid; justify-items: start; gap: var(--space-3); inline-size: min(22rem, 100%); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }',
    '.sv-out-card h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sv-out-card p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Wider and narrower previews.
    '@container (min-width: 44rem) { .sv-charts, .sv-duo { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    '@container (min-width: 52rem) { .sv-inc { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.4fr); } }',
    '@container (min-width: 34rem) and (max-width: 52rem) {',
    '  .sv-body { grid-template-columns: 3.5rem minmax(0, 1fr); }',
    '  .sv-nav > small, .sv-nav-item > span:not(.hw-icon) { display: none; }',
    '  .sv-nav-item { justify-content: center; }',
    '}',
    '@container (max-width: 44rem) {',
    '  .sv-svc { grid-template-columns: minmax(0, 1fr) auto; }',
    '  .sv-svc > .sv-bar-wrap { grid-row: 2; grid-column: 1 / -1; }',
    '  .sv-svc > .sv-up { grid-row: 1; grid-column: 2; }',
    '  .sv-sort-pick { display: grid; }',
    '  .sv-cards thead { display: none; }',
    '  .sv-cards, .sv-cards tbody { display: grid; gap: var(--space-2); }',
    '  .sv-cards tr { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2) var(--space-3); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '  .sv-cards td { display: grid; align-content: start; gap: 2px; min-inline-size: 0; padding: 0; border: 0; }',
    '  .sv-cards td::before { content: attr(data-label); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '  .sv-cards td[data-wide] { grid-column: 1 / -1; }',
    '  .sv-cards td[data-bare]::before { content: none; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .sv-head { position: relative; padding-inline: var(--space-3); }',
    '  .sv-head > .sv-menu { display: inline-grid; }',
    '  .sv-tag, .sv-live > span:last-child:not(.hw-live), .sv-live .hw-live > span:last-child { display: none; }',
    '  .sv-tools { order: 2; }',
    '  .sv-envs { order: 3; }',
    '  .sv-body { grid-template-columns: minmax(0, 1fr); }',
    '  .sv-nav { display: none; }',
    '  .sv-main { gap: var(--space-3); padding: var(--space-3); }',
    '  .sv-stat .hw-kpi-value, .sv-value strong { font-size: var(--sc-h3); }',
    '  .sv-svc .sv-bar > span:nth-child(-n + 60) { display: none; }',
    '  .sv-ends > span:first-child { display: none; }',
    '  .sv-ends > span:nth-child(2) { display: inline; }',
    '  .sv-busy > li { grid-template-columns: minmax(0, 1fr); gap: 2px; }',
    '  .sv-logline { grid-template-columns: auto auto minmax(0, 1fr); }',
    '  .sv-logmsg { grid-column: 1 / -1; }',
    '  .sv-modal { padding: var(--space-4); }',
    '}'
  ].join('\n');

  function start() {
    return {
      page: 'overview',
      env: 0,
      loading: false,
      drawer: false,
      pop: null,
      unread: [true, true, true, false],
      range: 0,
      refresh: 1,
      paused: false,
      region: 0,
      tick: 0,
      clock: 0,
      q: '',
      sstatus: 0,
      sort: 'name',
      dir: 1,
      server: null,
      restarting: {},
      restarted: {},
      dialog: null,
      term: [],
      termFrom: 0,
      termDraft: '',
      itab: 0,
      incident: null,
      istate: {},
      ilog: {},
      assignee: {},
      pick: null,
      draft: { text: '', phase: 0 },
      errors: {},
      feed: [],
      logN: 60,
      tail: true,
      levels: [true, true, true],
      lq: '',
      lsvc: 0,
      wrap: false,
      line: null,
      rules: [true, true, true, true, false],
      limits: [85, 90, 500, 2, 80],
      editing: null,
      editValue: '',
      channels: [true, true, true, false],
      shipped: [[], []],
      shipN: 0,
      rolled: {},
      target: null,
      signedOut: false,
      toast: null,
      toastN: 0,
      focus: null,
      opener: null,
      opener2: null
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }
  // A repeatable random number in [0, 1) for a seed and a step.
  function noise(seed, n) {
    var x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  // The same, smoothed between whole steps (a line that wanders rather than jumps).
  function smooth(seed, t) {
    var i = Math.floor(t);
    var f = t - i;
    var u = f * f * (3 - 2 * f);
    var a = noise(seed, i);
    return a + (noise(seed, i + 1) - a) * u;
  }
  // The round number at or above v the axis ends on (1, 2, 2.5 or 5 times a power of ten).
  function nice(v) {
    var p = Math.pow(10, Math.floor(Math.log(Math.max(v, 1)) / Math.LN10));
    var steps = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * p >= v) return steps[i] * p;
    return 10 * p;
  }
  // A typed number (Arabic-Indic digits and either decimal mark too), or NaN.
  function parseNum(s) {
    var t = String(s)
      .trim()
      .replace(/[٠-٩]/g, function (c) {
        return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));
      })
      .replace(/[٫,]/g, '.')
      .replace(/[%٪\s]/g, '');
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var U = T.ui;
    var O = T.overview;
    var keyed = {};
    var rtl = ctx.lang === 'ar';
    var env = S.env;
    var hot = []; // what every refresh updates in place (the charts, the bars, the clock)
    var rules = null;
    try {
      rules = new Intl.PluralRules(ctx.lang);
    } catch (e) {
      rules = null;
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
          if (attrs[a] != null) n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function ib(cls, k, meaning, label, on, attrs) {
      var n = b('sv-iconbtn' + (cls ? ' ' + cls : ''), k, null, on, attrs);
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
    function svg(tag, cls) {
      var n = document.createElementNS(NS, tag);
      if (cls) n.setAttribute('class', cls);
      return n;
    }
    // Text with {x} {y} {z} {t} filled in, each value isolated (host names and versions inside Arabic lines).
    function rich(tag, cls, str, map) {
      var n = el(tag, cls);
      String(str)
        .split(/(\{[a-z]+\})/)
        .forEach(function (part) {
          var m = /^\{([a-z]+)\}$/.exec(part);
          if (m && Object.prototype.hasOwnProperty.call(map, m[1])) n.appendChild(el('bdi', null, String(map[m[1]])));
          else if (part) n.appendChild(document.createTextNode(part));
        });
      return n;
    }
    function avatar(letter, size) {
      var a = el('span', 'sv-avatar', letter);
      a.setAttribute('aria-hidden', 'true');
      if (size) a.setAttribute('data-size', size);
      return a;
    }
    function pill(tone, text) {
      var p = el('span', 'sv-pill', text);
      p.setAttribute('data-tone', tone);
      return p;
    }
    function sevBadge(sev) {
      var s = el('span', 'sv-sev');
      s.setAttribute('data-sev', String(sev));
      s.appendChild(el('b', null, 'SEV' + (sev + 1)));
      s.appendChild(el('span', null, T.incidents.sev[sev]));
      return s;
    }
    function toggle(k, on, label, click) {
      return b('sv-switch', k, null, click, { role: 'switch', 'aria-checked': String(on), 'aria-label': label });
    }
    function select(k, options, current, onChange, cls) {
      var s = el('select', cls || 'sv-select');
      s.setAttribute('data-k', k);
      s.id = 'sv-' + k;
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
    function ctl(label, control) {
      var l = el('label', 'sv-ctl');
      l.setAttribute('for', control.id);
      l.appendChild(el('span', null, label));
      l.appendChild(control);
      return l;
    }
    function field(label, control, error, hint) {
      var f = el('div', 'sv-field');
      var id = 'sv-' + control.getAttribute('data-k');
      control.id = id;
      var l = el('label', null, label);
      l.setAttribute('for', id);
      f.appendChild(l);
      f.appendChild(control);
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'sv-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      } else if (hint) {
        var h = el('p', 'sv-hint', hint);
        h.id = id + '-h';
        control.setAttribute('aria-describedby', h.id);
        f.appendChild(h);
      }
      return f;
    }
    function panel(title, extra) {
      var p = el('section', 'sv-panel');
      var h = el('div', 'sv-panel-head');
      h.appendChild(el('h3', null, title));
      if (extra) h.appendChild(typeof extra === 'string' ? el('small', null, extra) : extra);
      p.appendChild(h);
      return p;
    }
    // A name with its code under it (a region and its id, a service and its short name).
    function codeLine(name, code) {
      var n = el('span', null, name);
      var c = el('small', 'sv-id sv-code-line', code);
      c.setAttribute('dir', 'ltr');
      n.appendChild(c);
      return n;
    }
    function heading(title, lead, actions) {
      var top = el('div', 'sv-top');
      var h = el('div');
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(typeof lead === 'string' ? el('p', null, lead) : lead);
      top.appendChild(h);
      if (actions) top.appendChild(actions);
      return top;
    }

    /* ---------- words and numbers ---------- */

    function form(forms, n) {
      var cat = rules ? rules.select(n) : n === 1 ? 'one' : 'other';
      return fill(forms[cat] || forms.other, { n: ctx.num(n) });
    }
    function ago(min) {
      if (min == null || min < 1) return T.ago.now;
      if (min < 60) return form(T.ago.m, Math.round(min));
      if (min < 1440) return form(T.ago.h, Math.round(min / 60));
      return form(T.ago.d, Math.round(min / 1440));
    }
    function dur(min) {
      if (min < 60) return form(T.dur.m, Math.max(1, Math.round(min)));
      if (min < 1440) return form(T.dur.h, Math.round(min / 60));
      return form(T.dur.d, Math.floor(min / 1440));
    }
    function pct(v, digits) {
      return ctx.num(v / 100, { style: 'percent', maximumFractionDigits: digits == null ? 1 : digits });
    }
    function int(n) {
      return ctx.num(n, { useGrouping: false });
    }
    function pad(n, size) {
      return ctx.num(n, { minimumIntegerDigits: size, useGrouping: false });
    }
    function clock(sec) {
      var s = (((START + sec) % 86400) + 86400) % 86400;
      return pad(Math.floor(s / 3600), 2) + ':' + pad(Math.floor(s / 60) % 60, 2) + ':' + pad(s % 60, 2);
    }
    function still() {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function token(x) {
      if (x && typeof x === 'object') {
        if (x.t === 'env') return T.envNames[x.i];
        if (x.t === 'person') return T.people[x.i][0];
        if (x.t === 'rule') return T.alerts.names[x.i];
        if (x.t === 'channel') return T.alerts.kinds[x.i][0];
        if (x.t === 'target') return channelAddress(x.i);
        if (x.t === 'limit') return limitText(x.i, x.v);
      }
      return x == null ? '' : String(x);
    }
    // A channel's address; the texts' one is a phone number, written as the identity's locale says.
    function channelAddress(i) {
      return i === 2 ? ctx.telText(T.alerts.kinds[i][1]) : T.alerts.kinds[i][1];
    }
    function limitText(i, v) {
      return RULES[i][2] === 'pct' ? pct(v, 1) : ctx.num(v) + ' ' + T.units.ms;
    }

    /* ---------- the data as it stands ---------- */

    var region = S.region;
    var SV = SERVERS[env].map(function (s, i) {
      var key = env + ':' + s[0];
      var restarted = S.restarted[key] != null;
      var status = S.restarting[key] ? 'restarting' : restarted ? 'ok' : s[5];
      var base = restarted ? [s[3] ? Math.round(s[3] * 0.5) : 24, s[4] ? Math.round(s[4] * 0.75) : 36] : [s[3], s[4]];
      return {
        i: i,
        name: s[0],
        region: s[1],
        role: s[2],
        base: base,
        status: status,
        hours: restarted ? 0 : s[6],
        ip: s[7],
        type: s[8],
        key: key
      };
    });
    function inRegion(s) {
      return !region || s.region === region - 1;
    }
    function serverBy(name) {
      return SV.filter(function (s) {
        return s.name === name;
      })[0];
    }
    function load(srv, which, a) {
      if (srv.status === 'down' || srv.status === 'restarting') return 0;
      var seed = env * 211 + srv.i * 13 + which * 5;
      var v =
        srv.base[which] +
        (which ? 2.5 : 7) * (smooth(seed, a / 3) - 0.5) * 2 +
        (which ? 0.4 : 1.6) * (noise(seed + 1, a) - 0.5);
      return Math.max(1, Math.min(99, v));
    }
    function now(srv, which) {
      return load(srv, which, S.tick + POINTS - 1);
    }

    var INC = INCIDENTS.filter(function (x) {
      return x[1] === env;
    }).map(function (x) {
      return {
        id: x[0],
        svc: x[2],
        sev: x[3],
        status: S.istate[x[0]] || x[4],
        started: x[5],
        lasted: x[6],
        who: S.assignee[x[0]] != null ? S.assignee[x[0]] : x[7],
        rule: x[8],
        title: x[9],
        phase: x[10],
        base: x
      };
    });
    var svcState = CODES.map(function () {
      return 'ok';
    });
    INC.forEach(function (x) {
      if (x.status === 'resolved' || svcState[x.svc] === 'down') return;
      svcState[x.svc] = x.sev === 0 ? 'down' : 'degraded';
    });
    function openSev(sev) {
      return INC.filter(function (x) {
        return x.status !== 'resolved' && x.sev === sev;
      }).length;
    }

    // The four live figures: CPU and memory average the servers that run, the requests follow the region's share.
    var running = SV.filter(function (s) {
      return inRegion(s) && s.status !== 'down' && s.status !== 'restarting';
    });
    function average(w) {
      return running.length
        ? running.reduce(function (t, s) {
            return t + s.base[w];
          }, 0) / running.length
        : 1;
    }
    var bases = [
      average(0),
      average(1),
      [1840, 46][env] * [1, 0.58, 0.29, 0.13][region] * (svcState[2] === 'down' ? 0.93 : 1),
      [310, 220][env] + (svcState[3] !== 'ok' ? 190 : 0) + [0, 0, 25, 60][region]
    ];
    var AMP = [0.16, 0.05, 0.14, 0.2];
    var FREQ = [0.21, 0.12, 0.17, 0.27];
    function metric(m, a) {
      var seed = m * 101 + env * 17 + S.range * 7 + region * 3;
      var f = FREQ[m] * (1 + S.range * 0.3);
      var v = bases[m] * (1 + AMP[m] * ((smooth(seed, a * f) - 0.5) * 2 + 0.35 * (noise(seed + 5, a) - 0.5)));
      if (m === 3 && noise(seed + 9, a) > 0.92) v *= 1.4;
      return m < 2 ? Math.max(1, Math.min(99, v)) : Math.max(0, v);
    }
    var tops = [100, 100, nice(bases[2] * 1.45), nice(Math.max(bases[3] * 1.8, 100))];
    var errBase = [0.42, 1.1][env] + openSev(0) * 1.35 + openSev(1) * 0.3 + openSev(2) * 0.08;
    function errRate(a) {
      return errBase * (1 + 0.18 * (smooth(77 + env, a * 0.3) - 0.5) * 2);
    }

    // 90 days of each service: incidents of the environment mark their own day, the rest is quiet history.
    function day(svc, d) {
      var hit = null;
      INC.forEach(function (x) {
        if (x.svc !== svc || 89 - Math.floor(x.started / 1440) !== d) return;
        var tone = x.sev === 0 ? 'down' : 'degraded';
        var min = x.status === 'resolved' ? x.lasted || x.started : x.started;
        if (!hit || tone === 'down') hit = { tone: tone, min: min };
      });
      if (hit) return hit;
      var u = noise(env * 31 + svc * 7 + 3, d);
      if (u > 0.988) return { tone: 'down', min: 6 + Math.floor(noise(svc + 11, d) * 40) };
      if (u > 0.965) return { tone: 'degraded', min: 5 + Math.floor(noise(svc + 17, d) * 50) };
      return { tone: 'ok', min: 0 };
    }
    function dayPct(x) {
      return 100 - (x.tone === 'down' ? x.min : x.min * 0.25) / 14.4;
    }
    var DAYS = CODES.map(function (c, svc) {
      var list = [];
      for (var d = 0; d < 90; d++) list.push(day(svc, d));
      return list;
    });
    function uptime(svc, from) {
      var t = 0;
      for (var d = from; d < 90; d++) t += dayPct(DAYS[svc][d]);
      return t / (90 - from);
    }
    // A day of the uptime bars (the last is 30 November 2026), in the identity's calendar and digits.
    function dateOf(d) {
      return ctx.date(new Date(2026, 10, 30 - (89 - d)), { day: 'numeric', month: 'short' });
    }

    function deployList() {
      var list = (S.shipped[env] || [])
        .map(function (x) {
          return {
            key: 's' + x.id,
            v: x.v,
            svc: x.svc,
            change: 6,
            who: 0,
            min: null,
            status: S.rolled[env + ':s' + x.id] ? 'rolled' : x.status,
            fresh: true
          };
        })
        .concat(
          DEPLOYS[env].map(function (x, i) {
            return {
              key: 'd' + i,
              v: x[0],
              svc: x[1],
              change: x[2],
              who: x[3],
              min: x[4],
              status: S.rolled[env + ':d' + i] ? 'rolled' : x[5]
            };
          })
        );
      var current = {};
      list.forEach(function (x) {
        if (x.status === 'ok' && current[x.svc] == null) current[x.svc] = x;
      });
      return { list: list, current: current };
    }

    // The log line number n of this environment (the same every time it is drawn).
    function logLine(n) {
      var u = noise(env * 7 + 401, n);
      var err = env ? 0.05 : 0.09;
      var level = u < err ? 'error' : u < err + 0.2 ? 'warn' : 'info';
      var pool = [];
      LOGS.forEach(function (p, i) {
        if (p[0] === level) pool.push(i);
      });
      var p = pool[Math.floor(noise(env * 7 + 409, n) * pool.length)];
      var svc = LOGS[p][1];
      var hosts = SERVERS[env].filter(function (s) {
        return s[2] === svc && s[5] !== 'down';
      });
      if (!hosts.length) hosts = SERVERS[env];
      var host = hosts[Math.floor(noise(503, n) * hosts.length)][0];
      var ms = 8 + Math.floor(noise(601, n) * (level === 'info' ? 180 : 1900));
      var tech = LOGS[p][2]
        .replace('{ms}', String(ms))
        .replace('{id}', String(104300 + n))
        .replace('{r}', String(1 + (n % 3)))
        .replace('{s}', String(2 + (n % 9)))
        .replace('{n}', String(820 + ((n * 37) % 170)))
        .replace('{d4}', String(1000 + ((n * 7919) % 9000)));
      var trace = ((n * 2654435761) >>> 0).toString(16) + ((n * 40503 + 977) >>> 0).toString(16) + 'a3f1c9d07e5b2486';
      return {
        n: n,
        level: level,
        svc: svc,
        host: host,
        tech: tech,
        msg: T.logs.msgs[p],
        sec: n - 60,
        milli: Math.floor(noise(613, n) * 1000),
        trace: trace.slice(0, 16)
      };
    }
    function logMatch(x) {
      if (!S.levels[LEVELS.indexOf(x.level)]) return false;
      if (S.lsvc && x.svc !== S.lsvc - 1) return false;
      var q = S.lq.trim().toLowerCase();
      return !q || (x.msg + ' ' + x.tech + ' ' + x.host + ' ' + CODES[x.svc]).toLowerCase().indexOf(q) !== -1;
    }

    /* ---------- what the user does ---------- */

    function toast(key, x) {
      var id = S.toastN + 1;
      ctx.set({ toast: { k: key, x: x == null ? null : x, id: id }, toastN: id });
      ctx.later(4200, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    // The same from inside ctx.later (the state is changed there, and drawn once after).
    function laterToast(s, key, x) {
      s.toastN += 1;
      var id = s.toastN;
      s.toast = { k: key, x: x, id: id };
      ctx.later(4200, function (s2) {
        if (s2.toast && s2.toast.id === id) s2.toast = null;
      });
    }
    function go(page, extra) {
      var p = {
        page: page,
        pop: null,
        drawer: false,
        server: null,
        line: null,
        dialog: null,
        editing: null,
        errors: {}
      };
      if (extra)
        Object.keys(extra).forEach(function (k) {
          p[k] = extra[k];
        });
      ctx.set(p);
      ctx.reveal(0);
    }
    function openPanel(patch, focusK, opener) {
      patch.focus = focusK;
      patch.opener = opener;
      patch.pop = null;
      ctx.set(patch);
    }
    function closePanel() {
      ctx.set({ server: null, line: null, dialog: null, focus: S.opener });
    }
    function openDialog(name, focusK, opener, extra) {
      var p = extra || {};
      p.dialog = name;
      p.focus = focusK;
      p.opener2 = opener;
      p.pop = null;
      ctx.set(p);
    }
    function closeDialog(extra) {
      var p = extra || {};
      p.dialog = null;
      p.focus = S.opener2;
      ctx.set(p);
    }
    function addFeed(s, k, x) {
      s.feed = [{ k: k, x: x, env: env }].concat(s.feed).slice(0, 6);
    }
    // Esc closes what is on top: a threshold being edited, a dialog, a side panel, then a menu or the drawer.
    function closeTop() {
      if (S.editing != null) {
        ctx.set({ editing: null, errors: {}, focus: 'limit-' + S.editing });
        return true;
      }
      if (S.dialog) {
        closeDialog({ target: null, errors: {} });
        return true;
      }
      if (S.server != null || S.line != null) {
        closePanel();
        return true;
      }
      if (S.pop || S.drawer) {
        ctx.set({ pop: null, drawer: false, focus: S.pop ? 'pop-' + S.pop : 'menu' });
        return true;
      }
      return false;
    }
    function onKey(e) {
      if (e.key === 'Escape' && closeTop()) e.preventDefault();
    }
    // Tab stays inside an open dialog or panel.
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(
          box.querySelectorAll('button, input, select, textarea, [tabindex="0"]'),
          function (n) {
            return !n.disabled && n.offsetParent !== null;
          }
        );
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
    function drawToast() {
      if (!S.toast || !T.toasts[S.toast.k]) return;
      var wrap = el('div', 'sv-toasts');
      var t = el('div', 'sv-toast');
      t.setAttribute('role', 'status');
      t.appendChild(ctx.icon('check'));
      t.appendChild(rich('span', null, T.toasts[S.toast.k], { x: token(S.toast.x) }));
      wrap.appendChild(t);
      ctx.layer.appendChild(wrap);
    }
    ctx.layer.addEventListener('keydown', onKey);

    /* ---------- signed out ---------- */

    if (S.signedOut) {
      var out = el('div', 'sv-out');
      var card = el('div', 'sv-out-card');
      var br0 = el('div', 'sv-brand');
      br0.appendChild(el('span', 'sv-mark'));
      br0.appendChild(el('span', null, ctx.brand));
      card.appendChild(br0);
      card.appendChild(el('h2', null, U.out[0]));
      card.appendChild(el('p', null, U.out[1]));
      card.appendChild(
        primary(U.out[2], 'sign-in', function () {
          ctx.set({ signedOut: false, focus: 'pop-me' });
          toast('welcome');
        })
      );
      out.appendChild(card);
      drawToast();
      focusLater();
      return out;
    }

    /* ---------- the frame: header and side menu ---------- */

    var root = el('div', 'sv-app');
    root.addEventListener('keydown', onKey);
    root.addEventListener('click', function (e) {
      if (S.pop && !e.target.closest('[data-pop]')) ctx.set({ pop: null });
    });
    var live = !!REFRESH[S.refresh] && !S.paused;

    var head = el('header', 'sv-head');
    head.appendChild(
      ib(
        'sv-menu',
        'menu',
        'menu',
        U.menu,
        function () {
          ctx.set({ drawer: true, pop: null, focus: 'drawer-' + S.page, opener: 'menu' });
        },
        { 'aria-expanded': String(S.drawer) }
      )
    );
    function brand() {
      var br = el('div', 'sv-brand');
      br.appendChild(el('span', 'sv-mark'));
      br.appendChild(el('span', null, ctx.brand));
      br.appendChild(el('span', 'sv-tag', T.tag));
      return br;
    }
    head.appendChild(brand());
    var envs = el('div', 'sv-envs');
    envs.setAttribute('role', 'group');
    envs.setAttribute('aria-label', T.envLabel);
    T.envs.forEach(function (name, i) {
      var e = b(
        null,
        'env-' + i,
        null,
        function () {
          if (i === S.env) return;
          ctx.set({
            env: i,
            loading: true,
            server: null,
            line: null,
            incident: null,
            dialog: null,
            editing: null,
            pop: null,
            q: '',
            sstatus: 0,
            errors: {}
          });
          ctx.later(650, function (s) {
            s.loading = false;
          });
          toast('env', { t: 'env', i: i });
        },
        { 'aria-pressed': String(i === env), 'data-env': String(i) }
      );
      e.appendChild(el('span', 'sv-envdot'));
      e.appendChild(el('span', null, name));
      envs.appendChild(e);
    });
    head.appendChild(envs);

    var tools = el('div', 'sv-tools');
    var liveTag = el('span', 'sv-live');
    liveTag.setAttribute('data-on', String(live));
    // Live: the chart style's marker (ctx.liveMark); paused: a still gray dot and the word.
    if (live) liveTag.appendChild(ctx.liveMark({ label: U.live }));
    else {
      liveTag.appendChild(el('span', 'sv-pulse'));
      liveTag.appendChild(el('span', null, U.paused));
    }
    tools.appendChild(liveTag);

    var unread = S.unread.filter(Boolean).length;
    var bellWrap = el('div');
    bellWrap.setAttribute('data-pop', 'notes');
    var bell = ib(
      '',
      'pop-notes',
      'bell',
      U.notes,
      function () {
        ctx.set({ pop: S.pop === 'notes' ? null : 'notes' });
      },
      { 'aria-expanded': String(S.pop === 'notes'), 'aria-haspopup': 'true' }
    );
    if (unread) {
      var dot = el('span', 'sv-badge', ctx.num(unread));
      dot.setAttribute('aria-hidden', 'true');
      bell.appendChild(dot);
    }
    bellWrap.appendChild(bell);
    if (S.pop === 'notes') {
      var pop = el('div', 'sv-pop');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', U.notes);
      var ph = el('div', 'sv-pop-head');
      ph.appendChild(el('strong', null, U.notes));
      if (unread)
        ph.appendChild(
          b(null, 'mark-read', U.markRead, function () {
            ctx.set({ unread: [false, false, false, false], focus: 'pop-notes' });
          })
        );
      pop.appendChild(ph);
      T.notes.forEach(function (text, i) {
        var N = NOTES[i];
        var item = b('sv-pop-item', 'note-' + i, null, function () {
          var read = S.unread.slice();
          read[i] = false;
          if (N[2] === 'incident') go('incidents', { env: 0, unread: read, itab: 0, incident: 'INC-2041' });
          else if (N[2] === 'server')
            ctx.set({
              env: 0,
              unread: read,
              page: 'servers',
              pop: null,
              server: 'api-prod-03',
              focus: 'panel-close',
              opener: 'srv-api-prod-03'
            });
          else if (N[2] === 'deploys') go('deploys', { env: 0, unread: read });
          else go('overview', { unread: read });
        });
        if (!S.unread[i]) item.setAttribute('data-read', 'true');
        item.appendChild(el('span', 'sv-unread'));
        var tx = el('span');
        tx.appendChild(rich('span', null, text, { x: N[0] || '' }));
        tx.appendChild(el('small', null, ago(N[1])));
        item.appendChild(tx);
        pop.appendChild(item);
      });
      bellWrap.appendChild(pop);
    }
    tools.appendChild(bellWrap);

    var meWrap = el('div');
    meWrap.setAttribute('data-pop', 'me');
    var meBtn = b(
      'sv-me-btn',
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
      var mp = el('div', 'sv-pop');
      mp.setAttribute('role', 'menu');
      mp.setAttribute('aria-label', U.account);
      var who = el('div', 'sv-pop-who');
      who.appendChild(avatar(T.me[2]));
      var whoT = el('span');
      whoT.appendChild(el('strong', null, T.me[0]));
      whoT.appendChild(el('small', null, T.me[1]));
      var mail = el('small');
      mail.appendChild(el('bdi', null, T.me[3]));
      whoT.appendChild(mail);
      who.appendChild(whoT);
      mp.appendChild(who);
      mp.appendChild(el('hr'));
      [
        ['user', U.profile, 'profile'],
        ['clock', U.oncall, 'oncall']
      ].forEach(function (m, i) {
        var it = b(
          'sv-pop-item',
          'me-' + i,
          null,
          function () {
            ctx.set({ pop: null, focus: 'pop-me' });
            toast(m[2]);
          },
          { role: 'menuitem' }
        );
        it.appendChild(ctx.icon(m[0]));
        it.appendChild(el('span', null, m[1]));
        mp.appendChild(it);
      });
      mp.appendChild(el('hr'));
      var outKey = b(
        'sv-pop-item',
        'me-out',
        null,
        function () {
          ctx.set({ signedOut: true, pop: null, server: null, line: null, dialog: null, focus: 'sign-in' });
          ctx.reveal(0);
        },
        { role: 'menuitem', 'data-tone': 'danger' }
      );
      outKey.appendChild(ctx.icon('close'));
      outKey.appendChild(el('span', null, U.signOut));
      mp.appendChild(outKey);
      meWrap.appendChild(mp);
    }
    tools.appendChild(meWrap);
    head.appendChild(tools);
    root.appendChild(head);

    var openCount = INC.filter(function (x) {
      return x.status === 'open';
    }).length;
    function nav(box, inDrawer) {
      [
        [0, ['overview', 'servers', 'incidents', 'logs']],
        [1, ['alerts', 'deploys']]
      ].forEach(function (g) {
        box.appendChild(el('small', null, T.sections[g[0]]));
        g[1].forEach(function (p) {
          var item = b(
            'sv-nav-item',
            (inDrawer ? 'drawer-' : 'nav-') + p,
            null,
            function () {
              go(p);
            },
            { title: T.pages[p], 'aria-label': T.pages[p] }
          );
          if (S.page === p) item.setAttribute('aria-current', 'page');
          item.appendChild(ctx.icon(ICONS[p]));
          item.appendChild(el('span', null, T.pages[p]));
          if (p === 'incidents' && openCount) {
            var c = el('span', 'sv-count', ctx.num(openCount));
            item.appendChild(c);
          }
          box.appendChild(item);
        });
      });
      return box;
    }
    var body = el('div', 'sv-body');
    var side = el('nav', 'sv-nav');
    side.setAttribute('aria-label', T.nav);
    body.appendChild(nav(side, false));
    var main = el('main', 'sv-main');
    body.appendChild(main);
    root.appendChild(body);

    /* ---------- charts ---------- */

    function paths(values, top) {
      var step = W / (POINTS - 1);
      var line = ctx.chartPath(
        values.map(function (y, j) {
          return [j * step, HGT - 2 - (Math.min(y, top) / top) * (HGT - 6)];
        })
      );
      return [line, line + ' L' + W + ' ' + HGT + ' L0 ' + HGT + ' Z'];
    }
    // A live line chart: its path shifts by one step on every refresh (nothing else is drawn again).
    // o: { kind, valueAt(a), top, limit, axis(v), value(v), unit, onValues(values), describe(values) }
    function plot(o) {
      var box = el('div', 'sv-plot');
      box.setAttribute('data-metric', o.kind);
      box.setAttribute('role', 'img');
      var axis = el('div', 'sv-yaxis');
      axis.setAttribute('aria-hidden', 'true');
      [o.top, o.top / 2, 0].forEach(function (v) {
        axis.appendChild(el('span', null, o.axis(v)));
      });
      box.appendChild(axis);
      var canvas = el('div', 'sv-canvas');
      var pic = svg('svg', 'sv-svg');
      pic.setAttribute('viewBox', '0 0 ' + W + ' ' + HGT);
      pic.setAttribute('preserveAspectRatio', 'none');
      pic.setAttribute('aria-hidden', 'true');
      pic.setAttribute('focusable', 'false');
      [0.25, 0.5, 0.75].forEach(function (f) {
        var g = svg('line', 'sv-gridline');
        g.setAttribute('x1', '0');
        g.setAttribute('x2', String(W));
        g.setAttribute('y1', String(HGT * f));
        g.setAttribute('y2', String(HGT * f));
        pic.appendChild(g);
      });
      if (o.limit != null && o.limit <= o.top) {
        var ly = (HGT - 2 - (o.limit / o.top) * (HGT - 6)).toFixed(2);
        var lim = svg('line', 'sv-limit');
        lim.setAttribute('x1', '0');
        lim.setAttribute('x2', String(W));
        lim.setAttribute('y1', ly);
        lim.setAttribute('y2', ly);
        pic.appendChild(lim);
      }
      var g = svg('g', 'sv-slide');
      var area = svg('path', 'sv-area');
      var line = svg('path', 'sv-line');
      g.appendChild(area);
      g.appendChild(line);
      pic.appendChild(g);
      canvas.appendChild(pic);
      if (o.limit != null) {
        var tag = el('span', 'sv-limit-tag', fill(O.limit, { x: o.value(o.limit) + (o.unit ? ' ' + o.unit : '') }));
        if (o.limit <= o.top) tag.style.insetBlockStart = (100 - (o.limit / o.top) * 94 - 2).toFixed(1) + '%';
        else tag.setAttribute('data-off', 'true');
        canvas.appendChild(tag);
      }
      var guide = el('span', 'sv-guide');
      var read = el('span', 'sv-readout');
      guide.setAttribute('aria-hidden', 'true');
      read.setAttribute('aria-hidden', 'true');
      canvas.appendChild(guide);
      canvas.appendChild(read);
      box.appendChild(canvas);
      var xaxis = el('div', 'sv-xaxis');
      xaxis.setAttribute('aria-hidden', 'true');
      xaxis.appendChild(el('span', null, O.since[S.range]));
      xaxis.appendChild(el('span', null, O.now));
      box.appendChild(xaxis);

      function values() {
        var out = [];
        for (var j = 0; j < POINTS; j++) out.push(o.valueAt(S.tick + j));
        return out;
      }
      function draw(slide) {
        var v = values();
        var d = paths(v, o.top);
        line.setAttribute('d', d[0]);
        area.setAttribute('d', d[1]);
        if (slide && !still()) {
          g.style.transition = 'none';
          g.style.transform = 'translateX(' + (W / (POINTS - 1)).toFixed(2) + 'px)';
          g.getBoundingClientRect();
          g.style.transition = '';
          g.style.transform = '';
        }
        if (o.onValues) o.onValues(v);
        if (o.describe) box.setAttribute('aria-label', o.describe(v));
      }
      draw(false);
      hot.push(function () {
        draw(true);
      });
      canvas.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        if (!r.width) return;
        var x = rtl ? r.right - e.clientX : e.clientX - r.left;
        var j = Math.max(0, Math.min(POINTS - 1, Math.round((x / r.width) * (POINTS - 1))));
        var mins = Math.round(((POINTS - 1 - j) * RANGE_MIN[S.range]) / (POINTS - 1));
        read.textContent =
          o.value(o.valueAt(S.tick + j)) + (o.unit ? ' ' + o.unit : '') + ' · ' + (mins ? ago(mins) : O.now);
        var px = (j / (POINTS - 1)) * r.width;
        guide.style.insetInlineStart = px.toFixed(1) + 'px';
        var w = read.offsetWidth;
        read.style.insetInlineStart = Math.max(0, Math.min(r.width - w, px - w / 2)).toFixed(1) + 'px';
        guide.setAttribute('data-show', 'true');
        read.setAttribute('data-show', 'true');
      });
      canvas.addEventListener('pointerleave', function () {
        guide.removeAttribute('data-show');
        read.removeAttribute('data-show');
        read.style.insetInlineStart = '0px';
      });
      return box;
    }
    function maxOf(v) {
      return Math.max.apply(null, v);
    }
    function meanOf(v) {
      return (
        v.reduce(function (t, x) {
          return t + x;
        }, 0) / v.length
      );
    }
    // A chart in its panel: the title, the value now with the peak and the average, and the plot.
    function chartPanel(o) {
      var p = el('section', 'sv-panel');
      var h = el('div', 'sv-panel-head');
      h.appendChild(el('h3', null, o.title));
      if (o.sub) h.appendChild(el('small', null, o.sub));
      p.appendChild(h);
      var val = el('div', 'sv-value');
      var strong = el('strong');
      val.appendChild(strong);
      if (o.unit) val.appendChild(el('span', null, o.unit));
      var stats = el('small');
      val.appendChild(stats);
      p.appendChild(val);
      o.onValues = function (v) {
        strong.textContent = o.value(v[v.length - 1]);
        stats.textContent = fill(O.peak, { x: o.value(maxOf(v)) }) + ' · ' + fill(O.avg, { x: o.value(meanOf(v)) });
      };
      o.describe = function (v) {
        var u = o.unit ? ' ' + o.unit : '';
        return fill(O.summary, {
          name: o.title,
          now: o.value(v[v.length - 1]) + u,
          peak: o.value(maxOf(v)) + u,
          avg: o.value(meanOf(v)) + u
        });
      };
      p.appendChild(plot(o));
      return p;
    }
    function metricChart(m) {
      var limit = null;
      if (m === 0 && S.rules[0]) limit = S.limits[0];
      if (m === 1 && S.rules[1]) limit = S.limits[1];
      if (m === 3 && S.rules[2]) limit = S.limits[2];
      return chartPanel({
        kind: KINDS[m],
        title: O.charts[m][0],
        sub: m < 2 && region ? T.regions[region] : O.charts[m][1],
        valueAt: function (a) {
          return metric(m, a);
        },
        top: tops[m],
        limit: limit,
        unit: m === 2 ? T.units.rps : m === 3 ? T.units.ms : '',
        value: function (v) {
          return m < 2 ? pct(v, 1) : ctx.compact(Math.round(v));
        },
        axis: function (v) {
          return m < 2 ? pct(v, 0) : ctx.compact(v, { notation: 'compact', maximumFractionDigits: 1 });
        }
      });
    }
    function mini(srv, which) {
      var m = el('span', 'sv-mini');
      var track = el('span');
      var bar = el('span');
      track.appendChild(bar);
      m.appendChild(track);
      var val = el('b');
      m.appendChild(val);
      function set() {
        var v = now(srv, which);
        var off = srv.status === 'down' || srv.status === 'restarting';
        bar.style.inlineSize = Math.round(v) + '%';
        val.textContent = off ? '—' : pct(v, 0);
        m.setAttribute('data-tone', off || v >= 85 ? 'down' : v >= 70 ? 'warn' : 'ok');
      }
      set();
      hot.push(set);
      return m;
    }
    function serverTone(st) {
      return st === 'restarting' ? 'restarting' : st;
    }

    /* ---------- the pages ---------- */

    function overview() {
      var acts = el('div', 'sv-controls');
      acts.appendChild(
        ctl(
          O.range,
          select('range', O.ranges, S.range, function (v) {
            ctx.set({ range: v });
          })
        )
      );
      acts.appendChild(
        ctl(
          O.refresh,
          select('refresh', O.refreshes, S.refresh, function (v) {
            ctx.set({ refresh: v });
          })
        )
      );
      acts.appendChild(
        ctl(
          O.region,
          select('region', T.regions, S.region, function (v) {
            ctx.set({ region: v });
          })
        )
      );
      var pause = b(
        'sv-alt',
        'pause',
        null,
        function () {
          ctx.set({ paused: !S.paused });
        },
        { 'aria-pressed': String(S.paused) }
      );
      if (S.paused) pause.appendChild(ctx.icon('play'));
      else pause.appendChild(el('span', 'sv-pausei'));
      pause.appendChild(el('span', null, S.paused ? O.resume : O.pause));
      if (!REFRESH[S.refresh]) pause.disabled = true;
      acts.appendChild(pause);
      var upd = rich('p', null, U.updated, { t: clock(S.clock) });
      var updT = upd.querySelector('bdi');
      updT.setAttribute('dir', 'ltr');
      updT.className = 'sv-num';
      hot.push(function () {
        updT.textContent = clock(S.clock);
      });
      main.appendChild(heading(T.pages.overview, upd, acts));

      // The banner: the worst state of the services.
      var down = [];
      var slow = [];
      svcState.forEach(function (st, i) {
        if (st === 'down') down.push(T.services[i]);
        if (st === 'degraded') slow.push(T.services[i]);
      });
      var tone = down.length ? 'down' : slow.length ? 'degraded' : 'ok';
      var banner = el('div', 'sv-banner');
      banner.setAttribute('data-tone', tone);
      banner.setAttribute('role', 'status');
      var bi = el('span', 'sv-banner-icon');
      bi.appendChild(ctx.icon(tone === 'ok' ? 'check' : tone === 'down' ? 'close' : 'bell'));
      banner.appendChild(bi);
      var bt = el('div');
      bt.appendChild(el('strong', null, O.banner[tone][0]));
      var sep = rtl ? '، ' : ', ';
      if (down.length) bt.appendChild(el('small', null, fill(O.banner.lists[0], { x: down.join(sep) })));
      if (slow.length) bt.appendChild(el('small', null, fill(O.banner.lists[1], { x: slow.join(sep) })));
      bt.appendChild(el('small', null, O.banner[tone][1]));
      banner.appendChild(bt);
      if (tone !== 'ok')
        banner.appendChild(
          primary(O.banner.link, 'banner-incidents', function () {
            go('incidents', { itab: 0 });
          })
        );
      else
        banner.appendChild(
          primary(T.incidents.preview, 'banner-page', function () {
            openDialog('status-page', 'modal-close', 'banner-page');
          })
        );
      main.appendChild(banner);

      // The numbers.
      var stats = el('section', 'hw-kpis sv-stats');
      function stat(label, value, sub, tone) {
        var s = ctx.kpi(label, value, null);
        s.classList.add('sv-stat');
        if (tone) s.setAttribute('data-tone', tone);
        // The line under the number sits where the cards put a change.
        var line = el('span', 'hw-kpi-delta');
        line.appendChild(sub);
        s.appendChild(line);
        stats.appendChild(s);
        return { box: s, strong: s.querySelector('.hw-kpi-value') };
      }
      var up30 =
        CODES.reduce(function (t, c, i) {
          return t + uptime(i, 60);
        }, 0) / CODES.length;
      stat(
        O.stats[0][0],
        pct(up30, 2),
        rich('small', null, O.stats[0][1], { x: pct(99.9, 1) }),
        up30 < 99.9 ? 'warn' : 'ok'
      );
      var er = errRate(S.tick + POINTS - 1);
      var errStat = stat(
        O.stats[1][0],
        pct(er, 2),
        el('small', null, O.stats[1][1]),
        er > 1 ? 'danger' : er > 0.5 ? 'warn' : null
      );
      hot.push(function () {
        var v = errRate(S.tick + POINTS - 1);
        errStat.strong.textContent = pct(v, 2);
      });
      var unresolved = INC.filter(function (x) {
        return x.status !== 'resolved';
      }).length;
      stat(
        O.stats[2][0],
        ctx.num(unresolved),
        rich('small', null, O.stats[2][1], { x: ctx.num(openSev(0)) }),
        openSev(0) ? 'danger' : unresolved ? 'warn' : 'ok'
      );
      var mine = SV.filter(inRegion);
      var healthy = mine.filter(function (s) {
        return s.status === 'ok';
      }).length;
      stat(
        O.stats[3][0],
        ctx.num(healthy),
        rich('small', null, O.stats[3][1], { x: ctx.num(mine.length) }),
        healthy < mine.length ? 'warn' : 'ok'
      );
      main.appendChild(stats);

      // The live charts.
      var charts = el('div', 'sv-charts');
      [0, 1, 2, 3].forEach(function (m) {
        charts.appendChild(metricChart(m));
      });
      main.appendChild(charts);

      // The services over 90 days.
      var sp = panel(O.services[0], O.services[1]);
      var list = el('ul', 'sv-services');
      CODES.forEach(function (c, i) {
        var li = el('li', 'sv-svc');
        var name = el('div', 'sv-svc-name');
        name.appendChild(el('strong', null, T.services[i]));
        var st = el('span', 'sv-state', T.svc[svcState[i]]);
        st.setAttribute('data-tone', svcState[i]);
        name.appendChild(st);
        li.appendChild(name);
        li.appendChild(uptimeBar(i, 'up-' + i));
        li.appendChild(el('span', 'sv-up', pct(uptime(i, 0), 2)));
        list.appendChild(li);
      });
      sp.appendChild(list);
      main.appendChild(sp);

      // Recent events and the busiest servers.
      var duo = el('div', 'sv-duo');
      var fp = panel(
        T.feed.title,
        b('sv-link', 'feed-all', T.feed.all, function () {
          go('incidents');
        })
      );
      var feed = el('ul', 'sv-feed');
      S.feed
        .filter(function (f) {
          return f.env === env;
        })
        .forEach(function (f) {
          var li = el('li');
          li.setAttribute('data-new', 'true');
          var t = el('span', 'sv-tone');
          t.setAttribute('data-tone', f.k === 'reopened' ? 'down' : f.k === 'acked' ? 'warn' : 'ok');
          li.appendChild(t);
          li.appendChild(rich('span', null, T.feed.user[f.k], { x: f.x }));
          li.appendChild(el('small', null, T.ago.now));
          feed.appendChild(li);
        });
      FEED[env].forEach(function (f) {
        var li = el('li');
        var t = el('span', 'sv-tone');
        t.setAttribute('data-tone', f[0]);
        li.appendChild(t);
        li.appendChild(rich('span', null, T.feed.items[f[1]], { x: f[2] }));
        li.appendChild(el('small', null, ago(f[3])));
        feed.appendChild(li);
      });
      fp.appendChild(feed);
      duo.appendChild(fp);
      var bp = panel(O.busy, region ? T.regions[region] : T.regions[0]);
      var busy = el('ul', 'sv-busy');
      SV.filter(function (s) {
        return inRegion(s) && s.status !== 'down' && s.status !== 'restarting';
      })
        .sort(function (a, c) {
          return now(c, 0) - now(a, 0);
        })
        .slice(0, 4)
        .forEach(function (s) {
          var li = el('li');
          var hb = b('sv-host', 'busy-' + s.name, s.name, function () {
            ctx.set({
              page: 'servers',
              server: s.name,
              pop: null,
              focus: 'panel-close',
              opener: 'srv-' + s.name
            });
          });
          hb.setAttribute('dir', 'ltr');
          li.appendChild(hb);
          li.appendChild(mini(s, 0));
          busy.appendChild(li);
        });
      bp.appendChild(busy);
      duo.appendChild(bp);
      main.appendChild(duo);
    }

    // 90 small ticks; the pointer or the arrow keys say a day (a slider over the days, for the keyboard).
    function uptimeBar(svc, k, small) {
      var days = DAYS[svc];
      var wrap = el('div', 'sv-bar-wrap');
      var bar = el('div', 'sv-bar');
      var ticks = [];
      var from = small ? 60 : 0;
      for (var d = from; d < 90; d++) {
        var s = el('span');
        s.setAttribute('data-tone', days[d].tone);
        s.setAttribute('data-day', String(d));
        bar.appendChild(s);
        ticks[d] = s;
      }
      wrap.appendChild(bar);
      if (small) {
        bar.setAttribute('aria-hidden', 'true');
        return wrap;
      }
      bar.setAttribute('role', 'slider');
      bar.tabIndex = 0;
      bar.setAttribute('data-k', k);
      keyed[k] = bar;
      bar.setAttribute('aria-label', fill(O.bar, { name: T.services[svc] }));
      bar.setAttribute('aria-valuemin', '1');
      bar.setAttribute('aria-valuemax', '90');
      var tip = el('span', 'sv-tip');
      tip.setAttribute('aria-hidden', 'true');
      wrap.appendChild(tip);
      var ends = el('div', 'sv-ends');
      ends.setAttribute('aria-hidden', 'true');
      O.ends.forEach(function (t) {
        ends.appendChild(el('span', null, t));
      });
      wrap.appendChild(ends);
      var cur = 89;
      function text(d) {
        var x = days[d];
        return (
          dateOf(d) +
          ' · ' +
          pct(dayPct(x), 2) +
          ' · ' +
          (x.tone === 'ok' ? O.day.ok : fill(O.day[x.tone], { x: form(T.dur.m, x.min) }))
        );
      }
      function setNow(d) {
        cur = d;
        bar.setAttribute('aria-valuenow', String(d + 1));
        bar.setAttribute('aria-valuetext', text(d));
      }
      function show(d) {
        ticks.forEach(function (t) {
          if (t) t.removeAttribute('data-on');
        });
        var t = ticks[d];
        if (!t) return;
        t.setAttribute('data-on', 'true');
        tip.textContent = text(d);
        tip.setAttribute('data-show', 'true');
        var wr = wrap.getBoundingClientRect();
        var tr = t.getBoundingClientRect();
        var center = rtl ? wr.right - (tr.left + tr.width / 2) : tr.left + tr.width / 2 - wr.left;
        var w = tip.offsetWidth;
        tip.style.insetInlineStart = Math.max(0, Math.min(wr.width - w, center - w / 2)).toFixed(1) + 'px';
      }
      function hide() {
        ticks.forEach(function (t) {
          if (t) t.removeAttribute('data-on');
        });
        tip.removeAttribute('data-show');
        tip.style.insetInlineStart = '0px';
      }
      function firstShown() {
        for (var d = 0; d < 90; d++) if (ticks[d] && ticks[d].offsetWidth > 0) return d;
        return 0;
      }
      setNow(89);
      bar.addEventListener('pointerover', function (e) {
        var d = e.target && e.target.getAttribute ? e.target.getAttribute('data-day') : null;
        if (d != null) show(Number(d));
      });
      bar.addEventListener('pointerleave', function () {
        if (bar.getRootNode().activeElement === bar) show(cur);
        else hide();
      });
      bar.addEventListener('focus', function () {
        show(cur);
      });
      bar.addEventListener('blur', hide);
      bar.addEventListener('keydown', function (e) {
        var first = firstShown();
        var d = cur;
        var back = rtl ? 'ArrowRight' : 'ArrowLeft';
        var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
        if (e.key === back || e.key === 'ArrowDown') d -= 1;
        else if (e.key === fwd || e.key === 'ArrowUp') d += 1;
        else if (e.key === 'Home') d = first;
        else if (e.key === 'End') d = 89;
        else if (e.key === 'PageDown') d -= 7;
        else if (e.key === 'PageUp') d += 7;
        else return;
        e.preventDefault();
        d = Math.max(first, Math.min(89, d));
        setNow(d);
        show(d);
      });
      return wrap;
    }

    function serversPage() {
      var D = T.servers;
      main.appendChild(heading(T.pages.servers, rich('p', null, D.lead, { x: T.envNames[env] })));
      var p = el('section', 'sv-panel');
      var bar = el('div', 'sv-filters');
      var sl = el('label', 'sv-search');
      sl.appendChild(ctx.icon('search'));
      var q = el('input');
      q.type = 'search';
      q.value = S.q;
      q.placeholder = D.search;
      q.setAttribute('aria-label', D.search);
      q.setAttribute('data-k', 'srv-q');
      keyed['srv-q'] = q;
      q.addEventListener('input', function () {
        ctx.set({ q: q.value });
      });
      sl.appendChild(q);
      bar.appendChild(sl);

      var query = S.q.trim().toLowerCase();
      var matching = SV.filter(function (s) {
        return inRegion(s) && (!query || s.name.indexOf(query) !== -1 || s.ip.indexOf(query) !== -1);
      });
      var groups = [null, ['ok'], ['warn'], ['down', 'restarting']];
      var counts = groups.map(function (g) {
        return matching.filter(function (s) {
          return !g || g.indexOf(s.status) !== -1;
        }).length;
      });
      var seg = el('div', 'sv-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', D.filter);
      D.filters.forEach(function (f, i) {
        var k = b(
          null,
          'sst-' + i,
          null,
          function () {
            ctx.set({ sstatus: i });
          },
          { 'aria-pressed': String(S.sstatus === i) }
        );
        k.appendChild(el('span', null, f));
        k.appendChild(el('b', null, ctx.num(counts[i])));
        seg.appendChild(k);
      });
      bar.appendChild(seg);
      bar.appendChild(
        ctl(
          O.region,
          select('srv-region', T.regions, S.region, function (v) {
            ctx.set({ region: v });
          })
        )
      );
      var sortPick = ctl(
        U.sort,
        select('srv-sort', D.head, SORTS.indexOf(S.sort), function (v) {
          ctx.set({ sort: SORTS[v], dir: v === 0 || v === 1 ? 1 : -1 });
        })
      );
      sortPick.classList.add('sv-sort-pick');
      bar.appendChild(sortPick);
      p.appendChild(bar);

      var shown = matching.filter(function (s) {
        return !groups[S.sstatus] || groups[S.sstatus].indexOf(s.status) !== -1;
      });
      var order = { down: 0, restarting: 1, warn: 2, ok: 3 };
      shown.sort(function (a, c) {
        var x;
        if (S.sort === 'name') x = a.name.localeCompare(c.name);
        else if (S.sort === 'region') x = a.region - c.region;
        else if (S.sort === 'cpu') x = now(a, 0) - now(c, 0);
        else if (S.sort === 'mem') x = now(a, 1) - now(c, 1);
        else if (S.sort === 'status') x = order[a.status] - order[c.status];
        else x = a.hours - c.hours;
        return (x || a.name.localeCompare(c.name)) * S.dir;
      });
      p.appendChild(el('p', 'sv-count-line', fill(D.count, { x: ctx.num(shown.length), y: ctx.num(SV.length) })));

      if (!shown.length) {
        var empty = el('div', 'sv-empty');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('strong', null, D.none[0]));
        empty.appendChild(el('span', null, D.none[1]));
        empty.appendChild(
          b('sv-alt', 'clear-q', D.none[2], function () {
            ctx.set({ q: '', sstatus: 0, region: 0, focus: 'srv-q' });
          })
        );
        p.appendChild(empty);
      } else {
        var table = el('table', 'sv-table sv-cards');
        var thead = el('thead');
        var hr = el('tr');
        SORTS.forEach(function (c, i) {
          var th = el('th');
          th.setAttribute('scope', 'col');
          if (S.sort === c) th.setAttribute('aria-sort', S.dir > 0 ? 'ascending' : 'descending');
          var sb = b(
            null,
            'sort-' + c,
            null,
            function () {
              ctx.set({ sort: c, dir: S.sort === c ? -S.dir : c === 'name' || c === 'region' ? 1 : -1 });
            },
            { 'aria-label': fill(U.sortBy, { x: D.head[i] }) }
          );
          sb.appendChild(el('span', null, D.head[i]));
          sb.appendChild(ctx.icon('chevron'));
          th.appendChild(sb);
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        shown.forEach(function (s) {
          var tr = el('tr');
          tr.setAttribute('data-row', s.status === 'restarting' ? 'restarting' : s.name);
          tr.addEventListener('click', function (e) {
            if (e.target.closest('.sv-host')) return;
            openPanel({ server: s.name }, 'panel-close', 'srv-' + s.name);
          });
          function cell(label, node, wide) {
            var td = el('td');
            td.setAttribute('data-label', label);
            if (wide) td.setAttribute('data-wide', 'true');
            td.appendChild(node);
            tr.appendChild(td);
            return td;
          }
          var host = b('sv-host', 'srv-' + s.name, s.name, function () {
            openPanel({ server: s.name }, 'panel-close', 'srv-' + s.name);
          });
          host.setAttribute('dir', 'ltr');
          var c0 = cell(D.head[0], host);
          c0.setAttribute('data-bare', 'true');
          var ip = el('div', 'sv-ip sv-id', s.ip);
          ip.setAttribute('dir', 'ltr');
          c0.appendChild(ip);
          cell(D.head[1], el('span', null, T.regions[s.region + 1]));
          cell(D.head[2], mini(s, 0));
          cell(D.head[3], mini(s, 1));
          cell(D.head[4], pill(serverTone(s.status), T.srv[s.status]));
          cell(
            D.head[5],
            el(
              'span',
              'sv-num',
              s.status === 'down' || s.status === 'restarting' ? '—' : s.hours < 1 ? D.fresh : dur(s.hours * 60)
            )
          );
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        p.appendChild(table);
      }
      main.appendChild(p);
    }

    function incidentsPage() {
      var I = T.incidents;
      var acts = el('div', 'sv-actions');
      acts.appendChild(
        b('sv-alt', 'status-page', I.preview, function () {
          openDialog('status-page', 'modal-close', 'status-page');
        })
      );
      main.appendChild(heading(T.pages.incidents, I.lead, acts));
      var states = ['open', 'ack', 'resolved'];
      var tabs = el('div', 'sv-tabs');
      tabs.setAttribute('role', 'tablist');
      states.forEach(function (st, i) {
        var n = INC.filter(function (x) {
          return x.status === st;
        }).length;
        var t = b(
          null,
          'itab-' + i,
          null,
          function () {
            ctx.set({ itab: i, incident: null, errors: {}, pick: null });
          },
          { role: 'tab', 'aria-selected': String(S.itab === i) }
        );
        t.appendChild(el('span', null, I.tabs[i]));
        t.appendChild(el('b', null, ctx.num(n)));
        tabs.appendChild(t);
      });
      main.appendChild(tabs);
      var list = INC.filter(function (x) {
        return x.status === states[S.itab];
      }).sort(function (a, c) {
        return a.started - c.started;
      });
      var sel =
        list.filter(function (x) {
          return x.id === S.incident;
        })[0] ||
        list[0] ||
        null;
      var wrap = el('div', 'sv-inc');
      wrap.setAttribute('role', 'tabpanel');
      wrap.setAttribute('aria-label', I.tabs[S.itab]);
      var ul = el('ul', 'sv-inc-list');
      if (!list.length) {
        var none = el('li', 'sv-empty');
        none.appendChild(ctx.icon('check'));
        none.appendChild(el('span', null, I.empty));
        ul.appendChild(none);
      }
      list.forEach(function (x) {
        var li = el('li');
        var it = b(
          'sv-inc-item',
          'inc-' + x.id,
          null,
          function () {
            var narrow = root.getBoundingClientRect().width < 52 * 16;
            ctx.set({ incident: x.id, errors: {}, pick: null });
            if (narrow) ctx.reveal('.sv-detail');
          },
          sel === x ? { 'aria-current': 'true' } : null
        );
        var top = el('span');
        top.appendChild(sevBadge(x.sev));
        var id = el('span', 'sv-id', x.id);
        id.setAttribute('dir', 'ltr');
        top.appendChild(id);
        it.appendChild(top);
        it.appendChild(el('strong', null, I.titles[x.title]));
        it.appendChild(el('small', null, T.services[x.svc] + ' · ' + ago(x.started)));
        li.appendChild(it);
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      if (sel) wrap.appendChild(incidentDetail(sel));
      main.appendChild(wrap);
    }

    function baseEvents(x) {
      var B = x.base;
      var st0 = B[4];
      var s = x.started;
      var ev = [{ t: B[8] >= 0 ? 'triggered' : 'reported', at: s, tone: 'down' }];
      ev.push({ t: 'notified', at: s - 1, who: B[7], tone: 'info' });
      if (st0 !== 'open') ev.push({ t: 'acked', at: s - 6, who: B[7], tone: 'warn' });
      ev.push({ t: 'update', at: s - 8, who: B[7], text: T.incidents.notes[B[9]], phase: B[10], tone: 'info' });
      if (st0 === 'resolved') ev.push({ t: 'resolved', at: s - B[6], who: B[7], tone: 'ok' });
      return ev.sort(function (a, c) {
        return a.at - c.at;
      });
    }
    function latestUpdate(x) {
      var mine = (S.ilog[x.id] || []).filter(function (e) {
        return e.t === 'update';
      })[0];
      if (mine) return { text: mine.text, phase: mine.phase, at: null };
      var b0 = baseEvents(x).filter(function (e) {
        return e.t === 'update';
      })[0];
      return b0 ? { text: b0.text, phase: b0.phase, at: b0.at } : null;
    }

    function incidentDetail(x) {
      var I = T.incidents;
      var d = el('section', 'sv-panel sv-detail');
      d.setAttribute('aria-labelledby', 'sv-inc-title');
      var hd = el('div', 'sv-detail-head');
      hd.appendChild(sevBadge(x.sev));
      var id = el('span', 'sv-id', x.id);
      id.setAttribute('dir', 'ltr');
      hd.appendChild(id);
      hd.appendChild(pill(x.status, I.status[x.status]));
      d.appendChild(hd);
      var h = el('h3', null, I.titles[x.title]);
      h.id = 'sv-inc-title';
      d.appendChild(h);
      var facts = el('dl', 'sv-facts');
      var length = x.status === 'resolved' ? x.lasted || x.started : x.started;
      [
        [I.facts[0], T.services[x.svc]],
        [I.facts[1], ago(x.started)],
        [I.facts[2], dur(length)],
        [I.facts[3], T.people[x.who][0]]
      ].forEach(function (f) {
        var row = el('div');
        row.appendChild(el('dt', null, f[0]));
        row.appendChild(el('dd', null, f[1]));
        facts.appendChild(row);
      });
      d.appendChild(facts);

      function move(status, ev, toastKey, tab, focusK) {
        ctx.set(function (s) {
          s.istate = Object.assign({}, s.istate);
          s.istate[x.id] = status;
          s.ilog = Object.assign({}, s.ilog);
          s.ilog[x.id] = [{ t: ev, who: 0 }].concat(s.ilog[x.id] || []);
          s.itab = tab;
          s.incident = x.id;
          s.focus = focusK;
          addFeed(s, ev, x.id);
        });
        toast(toastKey, x.id);
      }
      var acts = el('div', 'sv-actions');
      if (x.status === 'open')
        acts.appendChild(
          primary(I.ack, 'inc-ack', function () {
            move('ack', 'acked', 'acked', 1, 'inc-resolve');
          })
        );
      if (x.status !== 'resolved')
        acts.appendChild(
          b('sv-alt', 'inc-resolve', I.resolve, function () {
            move('resolved', 'resolved', 'resolved', 2, 'inc-reopen');
          })
        );
      else
        acts.appendChild(
          b('sv-alt', 'inc-reopen', I.reopen, function () {
            move('open', 'reopened', 'reopened', 0, 'inc-ack');
          })
        );
      d.appendChild(acts);

      // Assign the on-call.
      var asg = el('div', 'sv-actions');
      var whoSel = select(
        'inc-who',
        T.people.map(function (p) {
          return p[0];
        }),
        S.pick == null ? x.who : S.pick,
        function (v) {
          ctx.keep({ pick: v });
        }
      );
      var wf = field(I.assignLabel, whoSel);
      wf.classList.add('sv-grow');
      asg.appendChild(wf);
      asg.appendChild(
        b('sv-alt', 'inc-assign', I.assign, function () {
          var pick = S.pick == null ? x.who : S.pick;
          ctx.set(function (s) {
            s.assignee = Object.assign({}, s.assignee);
            s.assignee[x.id] = pick;
            s.ilog = Object.assign({}, s.ilog);
            s.ilog[x.id] = [{ t: 'assigned', who: 0, to: pick }].concat(s.ilog[x.id] || []);
            s.pick = null;
          });
          toast('assigned', { t: 'person', i: pick });
        })
      );
      d.appendChild(asg);

      // Post an update.
      d.appendChild(el('h4', 'sv-sub', I.update));
      var up = el('div', 'sv-actions');
      var phase = select('inc-phase', I.phases, S.draft.phase, function (v) {
        ctx.keep(function (s) {
          s.draft = { text: s.draft.text, phase: v };
        });
      });
      up.appendChild(field(I.phase, phase));
      d.appendChild(up);
      var ta = el('textarea', 'sv-input');
      ta.value = S.draft.text;
      ta.setAttribute('data-k', 'inc-text');
      keyed['inc-text'] = ta;
      ta.addEventListener('input', function () {
        var v = ta.value;
        ctx.keep(function (s) {
          s.draft = { text: v, phase: s.draft.phase };
        });
      });
      d.appendChild(field(I.text, ta, S.errors.update ? I.required : null, I.hint));
      var postRow = el('div', 'sv-actions');
      postRow.appendChild(
        primary(I.post, 'inc-post', function () {
          var text = S.draft.text.trim();
          if (!text) return ctx.set({ errors: { update: true }, focus: 'inc-text' });
          ctx.set(function (s) {
            s.ilog = Object.assign({}, s.ilog);
            s.ilog[x.id] = [{ t: 'update', who: 0, text: text, phase: s.draft.phase }].concat(s.ilog[x.id] || []);
            s.draft = { text: '', phase: s.draft.phase };
            s.errors = {};
            s.focus = 'inc-text';
          });
          toast('posted');
        })
      );
      d.appendChild(postRow);

      // The timeline, newest first.
      d.appendChild(el('h4', 'sv-sub', I.timeline));
      var ol = el('ol', 'sv-steps');
      var tones = {
        acked: 'warn',
        resolved: 'ok',
        reopened: 'down',
        assigned: 'info',
        update: 'info'
      };
      (S.ilog[x.id] || [])
        .map(function (e) {
          return {
            t: e.t,
            who: e.who,
            to: e.to,
            text: e.text,
            phase: e.phase,
            at: null,
            tone: tones[e.t],
            fresh: true
          };
        })
        .concat(baseEvents(x).reverse())
        .forEach(function (e) {
          var li = el('li');
          if (e.tone) li.setAttribute('data-tone', e.tone);
          var label;
          if (e.t === 'triggered') label = fill(I.events.triggered, { x: T.alerts.names[x.rule] });
          else if (e.t === 'assigned') label = fill(I.events.assigned, { x: T.people[e.to][0] });
          else if (e.t === 'update') label = fill(I.events.update, { x: I.phases[e.phase] });
          else label = I.events[e.t];
          li.appendChild(el('strong', null, label));
          if (e.text) li.appendChild(el('p', 'sv-quote', e.text));
          var meta = [];
          if (e.who != null) meta.push(T.people[e.who][0]);
          meta.push(e.at == null ? T.ago.now : ago(e.at));
          li.appendChild(el('small', null, meta.join(' · ')));
          ol.appendChild(li);
        });
      d.appendChild(ol);
      return d;
    }

    function logsPage() {
      var L = T.logs;
      main.appendChild(heading(T.pages.logs, L.lead));
      var p = el('section', 'sv-panel');
      var bar = el('div', 'sv-filters');
      var tail = b(
        'sv-alt',
        'tail',
        null,
        function () {
          ctx.set({ tail: !S.tail });
        },
        { 'aria-pressed': String(!S.tail) }
      );
      if (S.tail) tail.appendChild(el('span', 'sv-pausei'));
      else tail.appendChild(ctx.icon('play'));
      tail.appendChild(el('span', null, S.tail ? L.pause : L.resume));
      bar.appendChild(tail);
      var from = Math.max(0, S.logN - MAX_LINES);
      var windowLines = [];
      for (var n = S.logN - 1; n >= from; n--) windowLines.push(logLine(n));
      var counts = [0, 0, 0];
      windowLines.forEach(function (x) {
        counts[LEVELS.indexOf(x.level)] += 1;
      });
      var chips = el('div', 'sv-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', L.levelsLabel);
      var chipCounts = [];
      L.levels.forEach(function (name, i) {
        var c = b(
          'sv-chip',
          'lvl-' + i,
          null,
          function () {
            ctx.set(function (s) {
              s.levels = s.levels.slice();
              s.levels[i] = !s.levels[i];
            });
          },
          { 'aria-pressed': String(S.levels[i]), 'data-level': LEVELS[i] }
        );
        c.appendChild(el('span', null, name));
        var cn = el('b', null, ctx.num(counts[i]));
        chipCounts.push(cn);
        c.appendChild(cn);
        chips.appendChild(c);
      });
      bar.appendChild(chips);
      p.appendChild(bar);
      var bar2 = el('div', 'sv-filters');
      var sl = el('label', 'sv-search');
      sl.appendChild(ctx.icon('search'));
      var q = el('input');
      q.type = 'search';
      q.value = S.lq;
      q.placeholder = L.search;
      q.setAttribute('aria-label', L.search);
      q.setAttribute('data-k', 'log-q');
      keyed['log-q'] = q;
      q.addEventListener('input', function () {
        ctx.set({ lq: q.value });
      });
      sl.appendChild(q);
      bar2.appendChild(sl);
      bar2.appendChild(
        ctl(
          L.service,
          select('log-svc', [L.all].concat(T.services), S.lsvc, function (v) {
            ctx.set({ lsvc: v });
          })
        )
      );
      var wr = el('span', 'sv-switch-row');
      var sw = toggle('wrap', S.wrap, L.wrap, function () {
        ctx.set({ wrap: !S.wrap });
      });
      sw.id = 'sv-wrap';
      wr.appendChild(sw);
      var wl = el('label', null, L.wrap);
      wl.setAttribute('for', 'sv-wrap');
      wr.appendChild(wl);
      bar2.appendChild(wr);
      p.appendChild(bar2);

      var shown = windowLines.filter(logMatch);
      var shownText = el('p', 'sv-count-line', fill(L.shown, { x: ctx.num(shown.length) }));
      shownText.setAttribute('aria-live', 'off');
      p.appendChild(shownText);
      var box = el('div', 'sv-logbox');
      box.setAttribute('data-scroll', 'logs');
      box.setAttribute('data-wrap', String(S.wrap));
      box.setAttribute('role', 'log');
      box.setAttribute('aria-live', 'off');
      box.setAttribute('aria-label', T.pages.logs);
      var q0 = S.lq.trim().toLowerCase();
      function marked(parent, text) {
        if (!q0) {
          parent.appendChild(document.createTextNode(text));
          return;
        }
        var low = text.toLowerCase();
        var at = 0;
        var i = low.indexOf(q0);
        while (i !== -1) {
          if (i > at) parent.appendChild(document.createTextNode(text.slice(at, i)));
          parent.appendChild(el('mark', null, text.slice(i, i + q0.length)));
          at = i + q0.length;
          i = low.indexOf(q0, at);
        }
        if (at < text.length) parent.appendChild(document.createTextNode(text.slice(at)));
      }
      function row(x, fresh) {
        var r = b(
          'sv-logline',
          'log-' + x.n,
          null,
          function () {
            openPanel({ line: x.n }, 'panel-close', 'log-' + x.n);
          },
          { 'data-level': x.level, 'data-n': String(x.n) }
        );
        if (fresh) r.setAttribute('data-new', 'true');
        var t = el('span', 'sv-logtime', clock(x.sec) + '.' + pad(x.milli, 3));
        t.setAttribute('dir', 'ltr');
        r.appendChild(t);
        r.appendChild(el('span', 'sv-lvl', LEVEL_TAGS[LEVELS.indexOf(x.level)]));
        var sv = el('span', 'sv-logsvc');
        marked(sv, CODES[x.svc]);
        r.appendChild(sv);
        var msg = el('span', 'sv-logmsg');
        var m1 = el('span');
        marked(m1, x.msg);
        msg.appendChild(m1);
        msg.appendChild(document.createTextNode(' '));
        var tech = el('bdi', 'sv-tech');
        tech.setAttribute('dir', 'ltr');
        marked(tech, x.tech + ' host=' + x.host);
        msg.appendChild(tech);
        r.appendChild(msg);
        return r;
      }
      var listEl = null;
      if (!shown.length) {
        var empty = el('div', 'sv-empty');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('span', null, L.none));
        box.appendChild(empty);
      } else {
        listEl = el('div');
        shown.forEach(function (x) {
          listEl.appendChild(row(x, false));
        });
        box.appendChild(listEl);
      }
      p.appendChild(box);
      main.appendChild(p);

      // A new line every second while the stream is on (added in place; the oldest leaves the window).
      if (ctx.live && S.tail) {
        var timer = window.setInterval(function () {
          if (!root.isConnected) return window.clearInterval(timer);
          S.logN += 1;
          var x = logLine(S.logN - 1);
          counts[LEVELS.indexOf(x.level)] += 1;
          var gone = S.logN - 1 - MAX_LINES;
          if (gone >= 0) counts[LEVELS.indexOf(logLine(gone).level)] -= 1;
          chipCounts.forEach(function (c, i) {
            c.textContent = ctx.num(counts[i]);
          });
          if (logMatch(x)) {
            if (!listEl) return ctx.set({});
            listEl.insertBefore(row(x, !still()), listEl.firstChild);
          }
          if (listEl) {
            while (listEl.lastChild && Number(listEl.lastChild.getAttribute('data-n')) < S.logN - MAX_LINES)
              listEl.removeChild(listEl.lastChild);
            shownText.textContent = fill(L.shown, { x: ctx.num(listEl.children.length) });
          }
        }, 1000);
      }
    }

    function alertsPage() {
      var A = T.alerts;
      main.appendChild(heading(T.pages.alerts, A.lead));
      var rp = panel(A.rules);
      var table = el('table', 'sv-table sv-cards');
      var thead = el('thead');
      var hr = el('tr');
      A.head.forEach(function (h) {
        var th = el('th', null, h);
        th.setAttribute('scope', 'col');
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody');
      RULES.forEach(function (r, i) {
        var tr = el('tr');
        if (!S.rules[i]) tr.setAttribute('data-off', 'true');
        function cell(label, node, wide) {
          var td = el('td');
          td.setAttribute('data-label', label);
          if (wide) td.setAttribute('data-wide', 'true');
          td.appendChild(node);
          tr.appendChild(td);
          return td;
        }
        var name = el('span', 'sv-rule-name');
        name.appendChild(el('strong', null, A.names[i]));
        var nm = cell(A.head[0], name, true);
        nm.setAttribute('data-bare', 'true');
        var cond = el('span', 'sv-cond');
        cond.appendChild(el('span', null, A.when[i]));
        if (S.editing === i) {
          var ed = el('span', 'sv-edit');
          var inp = el('input', 'sv-input');
          inp.type = 'text';
          inp.setAttribute('inputmode', 'decimal');
          inp.setAttribute('dir', 'ltr');
          inp.value = S.editValue;
          inp.setAttribute('data-k', 'limit-in');
          inp.id = 'sv-limit-in';
          keyed['limit-in'] = inp;
          inp.setAttribute('aria-label', fill(A.value, { x: A.names[i] }));
          inp.addEventListener('input', function () {
            ctx.keep({ editValue: inp.value });
          });
          inp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              saveLimit(i);
            }
          });
          ed.appendChild(inp);
          ed.appendChild(el('span', null, r[2] === 'pct' ? '%' : T.units.ms));
          ed.appendChild(
            ib('', 'limit-save', 'check', A.save, function () {
              saveLimit(i);
            })
          );
          ed.appendChild(
            ib('', 'limit-cancel', 'close', U.cancel, function () {
              ctx.set({ editing: null, errors: {}, focus: 'limit-' + i });
            })
          );
          cond.appendChild(ed);
          if (S.errors.limit) {
            inp.setAttribute('aria-invalid', 'true');
            var err = el('span', 'sv-error', fill(A.range, { x: ctx.num(r[3]), y: ctx.num(r[4]) }));
            err.id = 'sv-limit-e';
            inp.setAttribute('aria-describedby', err.id);
            cond.appendChild(err);
          }
        } else {
          cond.appendChild(
            b(
              'sv-limit-btn',
              'limit-' + i,
              limitText(i, S.limits[i]),
              function () {
                ctx.set({
                  editing: i,
                  editValue: String(S.limits[i]),
                  errors: {},
                  focus: 'limit-in'
                });
              },
              { 'aria-label': fill(A.edit, { x: A.names[i] }) + ' (' + limitText(i, S.limits[i]) + ')' }
            )
          );
        }
        cond.appendChild(el('span', null, fill(A.for, { x: form(T.dur.m, r[5]) })));
        cell(A.head[1], cond, true);
        cell(A.head[2], sevBadge(r[6]));
        var tags = el('span', 'sv-tags');
        r[7].forEach(function (c) {
          var t = el('span', null, A.short[c]);
          if (!S.channels[c]) t.setAttribute('data-off', 'true');
          tags.appendChild(t);
        });
        cell(A.head[3], tags);
        cell(
          A.head[4],
          toggle('rule-' + i, S.rules[i], fill(A.toggle, { x: A.names[i] }), function () {
            var on = !S.rules[i];
            ctx.set(function (s) {
              s.rules = s.rules.slice();
              s.rules[i] = on;
            });
            toast(on ? 'ruleOn' : 'ruleOff', { t: 'rule', i: i });
          })
        );
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      rp.appendChild(table);
      main.appendChild(rp);

      var cp = panel(A.channels);
      var ul = el('ul', 'sv-channels');
      A.kinds.forEach(function (k, i) {
        var li = el('li', 'sv-channel');
        var ic = el('span', 'sv-chicon', CH_GLYPHS[i]);
        ic.setAttribute('aria-hidden', 'true');
        li.appendChild(ic);
        var tx = el('span');
        tx.appendChild(el('strong', null, k[0]));
        var small = el('small');
        small.appendChild(i === 2 ? ctx.tel(k[1]) : el('bdi', null, k[1]));
        tx.appendChild(small);
        li.appendChild(tx);
        li.appendChild(
          toggle('ch-' + i, S.channels[i], fill(A.toggle, { x: k[0] }), function () {
            var on = !S.channels[i];
            ctx.set(function (s) {
              s.channels = s.channels.slice();
              s.channels[i] = on;
            });
            toast(on ? 'chOn' : 'chOff', { t: 'channel', i: i });
          })
        );
        var test = b('sv-alt', 'ch-test-' + i, A.test, function () {
          if (!S.channels[i]) return;
          toast('tested', { t: 'target', i: i });
        });
        if (!S.channels[i]) test.setAttribute('aria-disabled', 'true');
        li.appendChild(test);
        ul.appendChild(li);
      });
      cp.appendChild(ul);
      main.appendChild(cp);
    }
    function saveLimit(i) {
      var r = RULES[i];
      var v = parseNum(S.editValue);
      if (!(v >= r[3] && v <= r[4])) return ctx.set({ errors: { limit: true }, focus: 'limit-in' });
      ctx.set(function (s) {
        s.limits = s.limits.slice();
        s.limits[i] = v;
        s.editing = null;
        s.errors = {};
        s.focus = 'limit-' + i;
      });
      toast('saved', { t: 'limit', i: i, v: v });
    }

    function deploysPage() {
      var D = T.deploys;
      main.appendChild(heading(T.pages.deploys, D.lead));
      var dl = deployList();
      var p = el('section', 'sv-panel');
      p.setAttribute('tabindex', '-1');
      p.setAttribute('data-k', 'deploy-list');
      p.setAttribute('aria-label', T.pages.deploys);
      var table = el('table', 'sv-table sv-cards');
      var thead = el('thead');
      var hr = el('tr');
      D.head.forEach(function (h) {
        var th = el('th', null, h);
        th.setAttribute('scope', 'col');
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody');
      dl.list.forEach(function (x) {
        var tr = el('tr');
        if (x.fresh) tr.setAttribute('data-new', 'true');
        function cell(label, node, wide) {
          var td = el('td');
          td.setAttribute('data-label', label);
          if (wide) td.setAttribute('data-wide', 'true');
          td.appendChild(node);
          tr.appendChild(td);
          return td;
        }
        var cur = dl.current[x.svc];
        var ver = el('span');
        var vv = el('span', 'sv-ver', x.v);
        vv.setAttribute('dir', 'ltr');
        ver.appendChild(vv);
        if (cur === x) ver.appendChild(el('span', 'sv-current', D.current));
        cell(D.head[0], ver);
        cell(D.head[1], el('span', null, T.services[x.svc]));
        cell(D.head[2], rich('span', null, D.changes[x.change], { x: x.v }), true);
        var whoEl = el('span', 'sv-who');
        whoEl.appendChild(avatar(T.people[x.who][1], 'sm'));
        whoEl.appendChild(el('span', null, T.people[x.who][0]));
        cell(D.head[3], whoEl);
        cell(D.head[4], el('span', null, ago(x.min)));
        cell(D.head[5], pill(x.status, D.status[x.status]));
        var act = el('span');
        if (x.status === 'ok' && cur && cur !== x && cur.v !== x.v) {
          var rb = b(
            'sv-alt',
            'rollback-' + x.key,
            D.rollback,
            function () {
              openDialog('rollback', 'rb-no', 'rollback-' + x.key, { target: x.key });
            },
            { 'aria-label': fill(D.rollbackTo, { x: x.v }) }
          );
          rb.prepend(ctx.icon('undo'));
          act.appendChild(rb);
        }
        cell(D.head[6], act);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      p.appendChild(table);
      main.appendChild(p);
    }

    if (S.loading) {
      main.appendChild(heading(T.pages[S.page], U.loading));
      var sk = el('div', 'sv-skel');
      sk.setAttribute('aria-busy', 'true');
      sk.setAttribute('aria-label', U.loading);
      for (var s0 = 0; s0 < 5; s0++) sk.appendChild(el('span'));
      main.appendChild(sk);
    } else if (S.page === 'servers') serversPage();
    else if (S.page === 'incidents') incidentsPage();
    else if (S.page === 'logs') logsPage();
    else if (S.page === 'alerts') alertsPage();
    else if (S.page === 'deploys') deploysPage();
    else overview();

    /* ---------- overlays ---------- */

    function veil(close) {
      var v = el('div', 'sv-veil');
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function sidePanel(titleNode, k) {
      var v = veil(closePanel);
      var p = el('aside', 'sv-side');
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-modal', 'true');
      p.setAttribute('aria-labelledby', 'sv-side-title');
      var bar = el('div', 'sv-side-bar');
      bar.appendChild(titleNode);
      bar.appendChild(ib('', 'panel-close', 'close', U.close, closePanel));
      p.appendChild(bar);
      var bd = el('div', 'sv-side-body');
      bd.setAttribute('data-scroll', k);
      p.appendChild(bd);
      v.appendChild(p);
      trap(p);
      ctx.layer.appendChild(v);
      return { panel: p, body: bd };
    }
    function modal(title, k, role, size) {
      var wrap = veil(function () {
        closeDialog({ target: null, errors: {} });
      });
      wrap.classList.add('sv-modal-wrap');
      var m = el('div', 'sv-modal');
      m.setAttribute('role', role || 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'sv-modal-title');
      m.setAttribute('data-scroll', k);
      if (size) m.setAttribute('data-size', size);
      var hd = el('div', 'sv-modal-head');
      var h = el('h3');
      h.id = 'sv-modal-title';
      if (typeof title === 'string') h.textContent = title;
      else h.appendChild(title);
      hd.appendChild(h);
      hd.appendChild(
        ib('', 'modal-close', 'close', U.close, function () {
          closeDialog({ target: null, errors: {} });
        })
      );
      m.appendChild(hd);
      wrap.appendChild(m);
      trap(m);
      ctx.layer.appendChild(wrap);
      return m;
    }
    function dialogKeys(box, cancelK, yes) {
      var a = el('div', 'sv-modal-actions');
      a.appendChild(
        b('sv-alt', cancelK, U.cancel, function () {
          closeDialog({ target: null });
        })
      );
      a.appendChild(yes);
      box.appendChild(a);
    }

    if (S.drawer) {
      var dv = veil(function () {
        ctx.set({ drawer: false, focus: 'menu' });
      });
      var drawer = el('nav', 'sv-drawer');
      drawer.setAttribute('aria-label', T.nav);
      var dh = el('div', 'sv-drawer-head');
      var dbr = el('div', 'sv-brand');
      dbr.appendChild(el('span', 'sv-mark'));
      dbr.appendChild(el('span', null, ctx.brand));
      dh.appendChild(dbr);
      dh.appendChild(
        ib('', 'drawer-close', 'close', U.close, function () {
          ctx.set({ drawer: false, focus: 'menu' });
        })
      );
      drawer.appendChild(dh);
      nav(drawer, true);
      dv.appendChild(drawer);
      trap(drawer);
      ctx.layer.appendChild(dv);
    }

    var srv = S.server != null && !S.loading ? serverBy(S.server) : null;
    if (srv) {
      var V = T.server;
      var tn = el('div');
      var st = el('h3', 'sv-host', srv.name);
      st.id = 'sv-side-title';
      st.setAttribute('dir', 'ltr');
      tn.appendChild(st);
      tn.appendChild(pill(serverTone(srv.status), T.srv[srv.status]));
      var sp = sidePanel(tn, 'server');
      var bd = sp.body;
      var busyNow = srv.status === 'restarting';
      if (busyNow) {
        var prog = el('div', 'sv-progress');
        prog.setAttribute('role', 'status');
        prog.appendChild(el('strong', null, V.restarting));
        var track = el('span');
        track.appendChild(el('span'));
        prog.appendChild(track);
        var steps = el('ol');
        V.steps.forEach(function (s) {
          steps.appendChild(el('li', null, s));
        });
        prog.appendChild(steps);
        bd.appendChild(prog);
      }
      var minis = el('div', 'sv-minis');
      [0, 1].forEach(function (w) {
        minis.appendChild(
          chartPanel({
            kind: w ? 'mem' : 'cpu',
            title: O.charts[w][0],
            valueAt: function (a) {
              return load(srv, w, a);
            },
            top: 100,
            limit: S.rules[w] ? S.limits[w] : null,
            unit: '',
            value: function (v) {
              return pct(v, 1);
            },
            axis: function (v) {
              return pct(v, 0);
            }
          })
        );
      });
      bd.appendChild(minis);
      var facts = el('dl', 'sv-facts');
      [
        [V.facts[0], srv.ip, true],
        [V.facts[1], codeLine(T.regions[srv.region + 1], REGION_CODES[srv.region])],
        [V.facts[2], T.services[srv.role]],
        [V.facts[3], V.os, true],
        [V.facts[4], srv.type, true],
        [V.facts[5], srv.status === 'down' || busyNow ? '—' : srv.hours < 1 ? T.servers.fresh : dur(srv.hours * 60)]
      ].forEach(function (f) {
        var row = el('div');
        row.appendChild(el('dt', null, f[0]));
        var dd = el('dd');
        var v = typeof f[1] === 'string' ? el('bdi', f[2] ? 'sv-mono' : null, f[1]) : f[1];
        dd.appendChild(v);
        row.appendChild(dd);
        facts.appendChild(row);
      });
      bd.appendChild(facts);
      bd.appendChild(el('h4', 'sv-sub', V.procs));
      if (srv.status === 'down' || busyNow) bd.appendChild(el('p', 'sv-hint', V.noProcs));
      else {
        var pt = el('table', 'sv-table');
        var ph0 = el('tr');
        V.procHead.forEach(function (h) {
          var th = el('th', null, h);
          th.setAttribute('scope', 'col');
          ph0.appendChild(th);
        });
        var pth = el('thead');
        pth.appendChild(ph0);
        pt.appendChild(pth);
        var ptb = el('tbody');
        var cpuNow = now(srv, 0);
        var memNow = now(srv, 1);
        PROCS[srv.role].forEach(function (pr, j) {
          var tr = el('tr');
          tr.appendChild(el('td', 'sv-num', int(1200 + srv.i * 97 + j * 31)));
          var nm = el('td', 'sv-mono', pr[0]);
          nm.setAttribute('dir', 'ltr');
          tr.appendChild(nm);
          tr.appendChild(el('td', 'sv-num', pct(Math.min(99, pr[1] * (cpuNow / 50)), 1)));
          tr.appendChild(el('td', 'sv-num', pct(Math.min(99, pr[2] * (memNow / 60)), 1)));
          ptb.appendChild(tr);
        });
        pt.appendChild(ptb);
        bd.appendChild(pt);
      }
      var foot = el('div', 'sv-side-foot');
      var con = primary(V.console, 'srv-console', function () {
        if (srv.status === 'down' || busyNow) return;
        openDialog('console', 'term-in', 'srv-console', { term: [], termFrom: 0, termDraft: '' });
      });
      if (srv.status === 'down' || busyNow) con.setAttribute('aria-disabled', 'true');
      foot.appendChild(con);
      var rs = b('sv-alt', 'srv-restart', busyNow ? V.restarting : V.restart, function () {
        if (busyNow) return;
        openDialog('restart', 'restart-no', 'srv-restart');
      });
      rs.prepend(ctx.icon('undo'));
      rs.setAttribute('data-tone', 'danger');
      if (busyNow) {
        rs.setAttribute('aria-disabled', 'true');
        rs.setAttribute('aria-busy', 'true');
      }
      foot.appendChild(rs);
      if (srv.status === 'down') {
        var hint = el('p', 'sv-hint', V.downHint);
        hint.id = 'sv-down-hint';
        con.setAttribute('aria-describedby', hint.id);
        foot.appendChild(hint);
      }
      sp.panel.appendChild(foot);

      if (S.dialog === 'restart') {
        var C = V.confirm;
        var rm = modal(rich('span', null, C[0], { x: srv.name }), 'dlg-restart', 'alertdialog');
        rm.appendChild(el('p', null, C[1]));
        dialogKeys(
          rm,
          'restart-no',
          b('sv-danger', 'restart-yes', C[2], function () {
            var key = srv.key;
            var name = srv.name;
            ctx.set(function (s) {
              s.restarting = Object.assign({}, s.restarting);
              s.restarting[key] = true;
              s.dialog = null;
              s.focus = 'srv-restart';
            });
            ctx.later(2400, function (s) {
              s.restarting = Object.assign({}, s.restarting);
              delete s.restarting[key];
              s.restarted = Object.assign({}, s.restarted);
              s.restarted[key] = s.clock;
              s.feed = [{ k: 'restart', x: name, env: Number(key.charAt(0)) }].concat(s.feed).slice(0, 6);
              laterToast(s, 'restarted', name);
            });
          })
        );
      }

      if (S.dialog === 'console') drawConsole(srv);
    }

    function termOutput(cmd, s) {
      var M = T.term;
      var cpu = now(s, 0);
      var days = Math.floor(s.hours / 24);
      var up = days + ' days, ' + (s.hours % 24) + ':' + String((s.i * 17) % 60).padStart(2, '0');
      if (s.hours < 1) up = 12 + s.i + ' min';
      var lavg = [cpu * 0.042, cpu * 0.047, cpu * 0.044]
        .map(function (v) {
          return v.toFixed(2);
        })
        .join(', ');
      var used = 30 + ((s.i * 13) % 50);
      if (cmd === 'help')
        return [['out', M.help]].concat(
          M.cmds.map(function (c) {
            return ['out', '  ' + c[0] + '        '.slice(c[0].length), c[1]];
          })
        );
      if (cmd === 'uptime')
        return [['out', ' ' + clockPlain(S.clock) + ' up ' + up + ',  1 user,  load average: ' + lavg]];
      if (cmd === 'df' || cmd === 'df -h')
        return [
          ['out', 'Filesystem      Size  Used Avail Use% Mounted on'],
          [
            'out',
            '/dev/nvme0n1p1   80G   ' +
              Math.round(used * 0.8) +
              'G   ' +
              (80 - Math.round(used * 0.8)) +
              'G  ' +
              used +
              '% /'
          ],
          [
            'out',
            '/dev/nvme1n1    200G  ' +
              (90 + used) +
              'G  ' +
              (110 - used) +
              'G  ' +
              Math.round(((90 + used) / 200) * 100) +
              '% /var/lib/data'
          ],
          ['out', 'tmpfs           7.8G     0  7.8G   0% /dev/shm']
        ];
      if (cmd === 'free' || cmd === 'free -h') {
        var usedG = (16 * now(s, 1)) / 100;
        return [
          ['out', '               total        used        free   available'],
          [
            'out',
            'Mem:            16Gi      ' +
              usedG.toFixed(1) +
              'Gi      ' +
              (16 - usedG).toFixed(1) +
              'Gi      ' +
              (16 - usedG * 0.8).toFixed(1) +
              'Gi'
          ],
          ['out', 'Swap:             0B          0B          0B']
        ];
      }
      if (!cmd) return [];
      return [['err', fill(M.unknown, { x: cmd })]];
    }
    function clockPlain(sec) {
      var s = (((START + sec) % 86400) + 86400) % 86400;
      return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
        .map(function (n) {
          return String(n).padStart(2, '0');
        })
        .join(':');
    }
    function drawConsole(s) {
      var M = T.term;
      var wrap = veil(function () {
        closeDialog({ term: [], termFrom: 0, termDraft: '' });
      });
      wrap.classList.add('sv-modal-wrap');
      var box = el('div', 'sv-term');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'sv-term-title');
      box.setAttribute('dir', 'ltr');
      var bar = el('div', 'sv-term-bar');
      var lights = el('span', 'sv-lights');
      lights.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 3; i++) lights.appendChild(el('span'));
      bar.appendChild(lights);
      var h = rich('h3', null, M.title, { x: s.name });
      h.id = 'sv-term-title';
      h.setAttribute('dir', ctx.lang === 'ar' ? 'rtl' : 'ltr');
      bar.appendChild(h);
      bar.appendChild(
        ib('', 'term-close', 'close', U.close, function () {
          closeDialog({ term: [], termFrom: 0, termDraft: '' });
        })
      );
      box.appendChild(bar);
      var outBox = el('div', 'sv-term-out');
      outBox.setAttribute('role', 'log');
      outBox.setAttribute('aria-live', 'polite');
      var arabic = /[\u0600-\u06FF]/;
      function line(kind, text, prompt, say) {
        var p = el('p');
        p.setAttribute('data-kind', kind);
        if (prompt) p.appendChild(el('span', 'sv-prompt', prompt));
        p.appendChild(document.createTextNode(text));
        if (say) p.appendChild(el('span', arabic.test(say) ? 'sv-say' : null, say));
        else if (arabic.test(text)) {
          p.setAttribute('dir', 'auto');
          p.classList.add('sv-say');
        }
        outBox.appendChild(p);
      }
      var prompt = 'deploy@' + s.name + ':~$ ';
      line('muted', fill(M.hello, { x: s.name + ' (' + s.ip + ')' }));
      S.term.slice(S.termFrom).forEach(function (cmd) {
        line('cmd', cmd, prompt);
        termOutput(cmd, s).forEach(function (o) {
          line(o[0] === 'err' ? 'err' : 'out', o[1], null, o[2]);
        });
      });
      box.appendChild(outBox);
      var inRow = el('div', 'sv-term-in');
      var pr = el('span', 'sv-prompt', '$');
      pr.setAttribute('aria-hidden', 'true');
      inRow.appendChild(pr);
      var inp = el('input');
      inp.type = 'text';
      inp.value = S.termDraft;
      inp.setAttribute('data-k', 'term-in');
      inp.setAttribute('aria-label', M.label);
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('autocapitalize', 'off');
      inp.placeholder = 'help';
      keyed['term-in'] = inp;
      inp.addEventListener('input', function () {
        ctx.keep({ termDraft: inp.value });
      });
      var back = 0;
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp') {
          var past = S.term.filter(function (c) {
            return c && c !== 'clear';
          });
          if (!past.length) return;
          e.preventDefault();
          back = Math.min(past.length, back + 1);
          inp.value = past[past.length - back];
          ctx.keep({ termDraft: inp.value });
          return;
        }
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var cmd = inp.value.trim().replace(/\s+/g, ' ');
        if (cmd === 'exit') return closeDialog({ term: [], termFrom: 0, termDraft: '' });
        ctx.set(function (st) {
          st.term = st.term.concat([cmd]);
          if (cmd === 'clear') st.termFrom = st.term.length;
          st.termDraft = '';
        });
      });
      inRow.appendChild(inp);
      box.appendChild(inRow);
      wrap.appendChild(box);
      trap(box);
      ctx.layer.appendChild(wrap);
      // The newest output is in sight (after the engine puts back the inner scrolls).
      if (ctx.live)
        Promise.resolve().then(function () {
          outBox.scrollTop = outBox.scrollHeight;
        });
    }

    var lineOpen = S.line != null && S.page === 'logs' && !S.loading ? logLine(S.line) : null;
    if (lineOpen) {
      var L = T.logs;
      var lt = el('h3', null, L.detail);
      lt.id = 'sv-side-title';
      var ls = sidePanel(lt, 'line');
      var lfacts = el('dl', 'sv-facts');
      [
        [L.facts[0], '2026-11-30 ' + clock(lineOpen.sec) + '.' + pad(lineOpen.milli, 3), true],
        [L.facts[1], LEVEL_TAGS[LEVELS.indexOf(lineOpen.level)], true],
        [L.facts[2], codeLine(T.services[lineOpen.svc], CODES[lineOpen.svc])],
        [L.facts[3], lineOpen.host, true],
        [L.facts[4], lineOpen.trace, true]
      ].forEach(function (f) {
        var row = el('div');
        row.appendChild(el('dt', null, f[0]));
        var dd = el('dd');
        var v = typeof f[1] === 'string' ? el('bdi', f[2] ? 'sv-mono' : null, f[1]) : f[1];
        if (f[2]) v.setAttribute('dir', 'ltr');
        dd.appendChild(v);
        row.appendChild(dd);
        lfacts.appendChild(row);
      });
      ls.body.appendChild(lfacts);
      ls.body.appendChild(el('h4', 'sv-sub', L.facts[5]));
      ls.body.appendChild(el('p', null, lineOpen.msg));
      var code = el('pre', 'sv-code');
      code.setAttribute('dir', 'ltr');
      code.textContent =
        '{\n  "level": "' +
        lineOpen.level +
        '",\n  "service": "' +
        CODES[lineOpen.svc] +
        '",\n  "host": "' +
        lineOpen.host +
        '",\n  "trace_id": "' +
        lineOpen.trace +
        '",\n  "msg": "' +
        lineOpen.tech +
        '"\n}';
      ls.body.appendChild(code);
      var lf = el('div', 'sv-side-foot');
      lf.appendChild(
        primary(L.copy, 'line-copy', function () {
          toast('copied');
        })
      );
      lf.appendChild(
        b('sv-alt', 'line-only', L.only, function () {
          ctx.set({ lsvc: lineOpen.svc + 1, line: null, focus: 'log-svc' });
        })
      );
      ls.panel.appendChild(lf);
    }

    if (S.dialog === 'rollback' && S.page === 'deploys' && !S.loading) {
      var dl0 = deployList();
      var target = dl0.list.filter(function (x) {
        return x.key === S.target;
      })[0];
      var curr = target ? dl0.current[target.svc] : null;
      if (target && curr) {
        var DC = T.deploys.confirm;
        var rbm = modal(rich('span', null, DC[0], { x: target.v }), 'dlg-rollback', 'alertdialog');
        rbm.appendChild(rich('p', null, DC[1], { x: target.v, y: T.services[target.svc], z: curr.v }));
        dialogKeys(
          rbm,
          'rb-no',
          b('sv-danger', 'rb-yes', DC[2], function () {
            var id = S.shipN + 1;
            var e0 = env;
            var v = target.v;
            ctx.set(function (s) {
              s.shipN = id;
              s.rolled = Object.assign({}, s.rolled);
              s.rolled[e0 + ':' + curr.key] = true;
              s.shipped = s.shipped.slice();
              s.shipped[e0] = [{ id: id, v: v, svc: target.svc, status: 'running' }].concat(s.shipped[e0]);
              s.dialog = null;
              s.target = null;
              s.focus = 'deploy-list';
            });
            ctx.later(2200, function (s) {
              s.shipped = s.shipped.slice();
              s.shipped[e0] = s.shipped[e0].map(function (x) {
                return x.id === id ? { id: x.id, v: x.v, svc: x.svc, status: 'ok' } : x;
              });
              s.feed = [{ k: 'rollback', x: v, env: e0 }].concat(s.feed).slice(0, 6);
              laterToast(s, 'rolled', v);
            });
          })
        );
      }
    }

    if (S.dialog === 'status-page' && !S.loading) {
      var P = T.statusPage;
      var pm = modal(P.title, 'dlg-status', 'dialog', 'wide');
      pm.appendChild(el('p', null, P.note));
      var page = el('div', 'sv-page');
      var pb = el('div', 'sv-brand');
      pb.appendChild(el('span', 'sv-mark'));
      pb.appendChild(el('span', null, ctx.brand));
      page.appendChild(pb);
      page.appendChild(el('h4', null, fill(P.heading, { x: ctx.brand })));
      var bad = svcState.some(function (st) {
        return st !== 'ok';
      });
      var worst = svcState.indexOf('down') !== -1 ? 'down' : bad ? 'degraded' : 'ok';
      var pbn = el('div', 'sv-banner');
      pbn.setAttribute('data-tone', worst);
      var pbi = el('span', 'sv-banner-icon');
      pbi.appendChild(ctx.icon(worst === 'ok' ? 'check' : worst === 'down' ? 'close' : 'bell'));
      pbn.appendChild(pbi);
      var pbt = el('div');
      pbt.appendChild(el('strong', null, bad ? P.issues : P.ok));
      pbn.appendChild(pbt);
      page.appendChild(pbn);
      var comps = el('ul', 'sv-page-svc');
      CODES.forEach(function (c, i) {
        var li = el('li');
        li.appendChild(el('strong', null, T.services[i]));
        var st = el('span', 'sv-state', T.svc[svcState[i]]);
        st.setAttribute('data-tone', svcState[i]);
        li.appendChild(st);
        li.appendChild(uptimeBar(i, null, true));
        comps.appendChild(li);
      });
      page.appendChild(comps);
      page.appendChild(el('h4', 'sv-sub', P.current));
      var cur = INC.filter(function (x) {
        return x.status !== 'resolved';
      });
      if (!cur.length) page.appendChild(el('p', 'sv-hint', P.none));
      var steps0 = el('ol', 'sv-steps');
      cur.forEach(function (x) {
        var li = el('li');
        li.setAttribute('data-tone', x.sev === 0 ? 'down' : 'warn');
        li.appendChild(el('strong', null, T.incidents.titles[x.title]));
        var u = latestUpdate(x);
        if (u) {
          li.appendChild(
            el('small', null, T.incidents.phases[u.phase] + ' · ' + (u.at == null ? T.ago.now : ago(u.at)))
          );
          li.appendChild(el('p', 'sv-quote', u.text));
        }
        steps0.appendChild(li);
      });
      if (cur.length) page.appendChild(steps0);
      page.appendChild(
        primary(P.subscribe, 'sp-sub', function () {
          toast('subscribed');
        })
      );
      pm.appendChild(page);
    }

    // The live part: every refresh moves the charts, the bars and the clock in place, while the scene is on screen.
    if (ctx.live && REFRESH[S.refresh] && !S.paused && !S.loading) {
      var every = REFRESH[S.refresh];
      var beat = window.setInterval(function () {
        if (!root.isConnected) return window.clearInterval(beat);
        S.tick += 1;
        S.clock += every;
        hot.forEach(function (fn) {
          fn();
        });
      }, every * 1000);
    }

    drawToast();
    focusLater();
    return root;
  }

  H.scenes.servers = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
