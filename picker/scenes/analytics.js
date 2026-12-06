/*
 * Preview scene: a web analytics dashboard that works (owner's request, 2026-11-30: five examples per project type,
 * «an experience close to 100%»). Browser: window.Hawiya.scenes.analytics.
 *
 * A privacy-friendly analytics product watching three sites: a dates store, a news site and an online academy. No
 * side menu: a slim top bar holds the site switcher, the pages and the «live now» count (a menu on a narrow
 * preview); under it a bar holds the period (presets and a small calendar), the comparison switch, the segment, the
 * filters and the export.
 *   - Overview: five numbers, each with its change and a small line, that pick what the big chart shows; the chart (an
 *     area with the previous period dashed when comparing, a crosshair under the pointer or the arrow keys, hours,
 *     days, weeks or months, drawn in); pages (top, entry, exit), sources (and channels), countries (letter badges,
 *     bars and a dot map), devices (a donut, browsers, systems), a funnel and the goals. A click on a page, a source,
 *     a country or a device adds a filter that every panel follows (made-up numbers that agree with each other); a
 *     filter with no visits (a page of another site, campaign visitors that came direct) shows an empty state.
 *   - Realtime: the count that changes every few seconds (its text is updated in place, the scene is not redrawn),
 *     page views per minute, what is open now and the latest visits.
 *   - Funnels: two funnels per site, with the drop-off between the steps.
 *   - Settings: general, the tracking code (copy, options, an installation check), goals (add, remove with undo) and
 *     the team (roles, invite).
 * The export shows its progress in a toast. Text-only DOM, logical properties, only the identity's variables; numbers
 * through ctx.num (the identity's digits in Arabic). The state holds indexes, ids and what the user typed, never
 * language text. In the first state the Overview shows the last 30 days of the store, visitors picked.
 *
 * Charts (add-ons batch 4): the series take the identity's chart colors in order (--color-chart-1 the period, 2 the
 * one before, then 3 and 4 for channels and devices), the lines, area, grid, bars and the line's end label follow its
 * chart and number style (ctx.chart.style, ctx.chartPath, the --chart-* variables), the changes are ctx.delta (a bounce
 * rate that falls is good news), the short numbers ctx.compact and the live markers ctx.liveMark.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var DAY = 86400000;
  // «Now» in the example: Monday 30 November 2026, a little after four in the afternoon.
  var TODAY = Date.UTC(2026, 10, 30);
  var NOW_HOUR = 16;
  var PAGES = ['overview', 'realtime', 'funnels', 'settings'];
  var RANGES = ['today', '7d', '30d', '12m', 'custom'];
  var INTERVALS = ['hour', 'day', 'week', 'month'];
  var METRICS = ['v', 'pv', 'b', 't', 'c'];
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var SOURCES = ['google', 'direct', 'instagram', 'snapchat', 'x', 'whatsapp', 'tiktok', 'newsletter', 'ads', 'bing'];
  var CHANNEL = {
    google: 'search',
    bing: 'search',
    direct: 'direct',
    instagram: 'social',
    snapchat: 'social',
    x: 'social',
    whatsapp: 'social',
    tiktok: 'social',
    newsletter: 'email',
    ads: 'paid'
  };
  var CHANNELS = ['search', 'direct', 'social', 'email', 'paid'];
  var COUNTRIES = ['sa', 'ae', 'kw', 'eg', 'qa', 'bh', 'om', 'jo', 'us', 'gb'];
  // Where each country's dot sits on the map: [longitude, latitude].
  var COUNTRY_AT = {
    sa: [45, 24],
    ae: [54.3, 24],
    kw: [47.7, 29.3],
    eg: [30.8, 26.8],
    qa: [51.2, 25.3],
    bh: [50.5, 26.1],
    om: [57, 21],
    jo: [36.2, 31],
    us: [-98, 39],
    gb: [-2, 54]
  };
  var DEVICES = ['mobile', 'desktop', 'tablet'];
  var BROWSERS = ['safari', 'chrome', 'samsung', 'edge', 'firefox', 'other'];
  var SYSTEMS = ['ios', 'android', 'windows', 'macos', 'linux'];
  var FILTER_DIMS = ['page', 'source', 'country', 'device'];
  // Visits through the day in Saudi Arabia (relative): quiet before dawn, busiest late in the evening.
  var HOURS = [45, 30, 18, 12, 9, 10, 16, 25, 35, 42, 46, 48, 47, 45, 44, 46, 50, 54, 56, 58, 62, 66, 68, 63];
  // The segments: their share of the visitors (or the dimension it comes from), what they allow, and how they lean.
  var SEGMENTS = [
    {},
    { f: 0.68, bounce: 1.1, dur: 0.85 },
    { f: 0.32, bounce: 0.8, dur: 1.35, cr: 1.5 },
    {
      main: 'device',
      only: { device: ['mobile'], os: ['ios', 'android'], browser: ['safari', 'chrome', 'samsung', 'other'] },
      dur: 0.9
    },
    {
      main: 'source',
      only: { source: ['instagram', 'snapchat', 'tiktok', 'newsletter', 'ads'] },
      bounce: 1.15,
      cr: 1.3
    }
  ];

  /* The sites. pages: [path, share of visitors, share of entries, share of exits]; the other lists follow the ids
     above; goals: the share of visitors that reach each goal; funnels: the share of visitors at each step. */
  var SITES = [
    {
      domain: 'nakhla.sa',
      base: 4200,
      ppv: 3.4,
      bounce: 0.41,
      dur: 172,
      cr: 0.031,
      live: 37,
      week: [1, 0.96, 0.95, 0.98, 1.12, 1.18, 1.05],
      ramadan: 1.6,
      friday: 1.45,
      national: 1.3,
      pages: [
        ['/', 0.31, 0.42, 0.24],
        ['/products/sukkari-dates', 0.14, 0.12, 0.12],
        ['/products/ajwa-madinah', 0.11, 0.09, 0.1],
        ['/collections/gift-boxes', 0.09, 0.07, 0.08],
        ['/cart', 0.08, 0.01, 0.12],
        ['/checkout', 0.06, 0, 0.14],
        ['/offers/white-friday', 0.07, 0.15, 0.06],
        ['/products/khalas-premium', 0.05, 0.04, 0.04],
        ['/blog/dates-benefits', 0.05, 0.09, 0.07],
        ['/account/orders', 0.04, 0.01, 0.03]
      ],
      sources: [0.3, 0.22, 0.12, 0.11, 0.04, 0.07, 0.05, 0.03, 0.05, 0.01],
      countries: [0.79, 0.06, 0.04, 0.02, 0.03, 0.02, 0.015, 0.01, 0.01, 0.005],
      devices: [0.74, 0.21, 0.05],
      browsers: [0.46, 0.38, 0.08, 0.05, 0.02, 0.01],
      os: [0.52, 0.27, 0.12, 0.08, 0.01],
      goals: [0.031, 0.085, 0.022, 0.052],
      funnels: [
        [1, 0.46, 0.14, 0.065, 0.031],
        [0.12, 0.07, 0.035, 0.018]
      ]
    },
    {
      domain: 'rewaq.news',
      base: 12600,
      ppv: 2.1,
      bounce: 0.58,
      dur: 128,
      cr: 0.012,
      live: 128,
      week: [1.05, 1.04, 1.02, 1, 0.95, 0.86, 0.92],
      ramadan: 1.15,
      friday: 1,
      national: 1.25,
      pages: [
        ['/', 0.22, 0.18, 0.15],
        ['/news/riyadh-metro-opening', 0.16, 0.22, 0.2],
        ['/sports/saudi-league-week-12', 0.14, 0.18, 0.17],
        ['/economy/tourism-2030', 0.1, 0.1, 0.1],
        ['/tech/ai-in-arabic', 0.09, 0.09, 0.09],
        ['/opinion/weekend-columns', 0.08, 0.06, 0.08],
        ['/culture/diriyah-season', 0.08, 0.09, 0.09],
        ['/newsletter', 0.05, 0.02, 0.05],
        ['/podcast/episode-48', 0.05, 0.05, 0.05],
        ['/about', 0.03, 0.01, 0.02]
      ],
      sources: [0.34, 0.18, 0.05, 0.07, 0.17, 0.1, 0.03, 0.04, 0.01, 0.01],
      countries: [0.62, 0.07, 0.05, 0.1, 0.03, 0.02, 0.02, 0.04, 0.03, 0.02],
      devices: [0.69, 0.25, 0.06],
      browsers: [0.41, 0.42, 0.09, 0.05, 0.02, 0.01],
      os: [0.46, 0.31, 0.14, 0.08, 0.01],
      goals: [0.012, 0.034, 0.02, 0.05],
      funnels: [
        [0.78, 0.41, 0.05, 0.012],
        [0.07, 0.034, 0.015]
      ]
    },
    {
      domain: 'masar.academy',
      base: 860,
      ppv: 4.2,
      bounce: 0.33,
      dur: 305,
      cr: 0.045,
      live: 6,
      week: [1.12, 1.1, 1.06, 1, 0.82, 0.72, 0.95],
      ramadan: 0.85,
      friday: 1.2,
      national: 1,
      pages: [
        ['/', 0.26, 0.38, 0.2],
        ['/courses/data-analysis', 0.15, 0.14, 0.12],
        ['/courses/ux-design', 0.12, 0.1, 0.1],
        ['/courses/python-basics', 0.1, 0.09, 0.09],
        ['/pricing', 0.09, 0.05, 0.14],
        ['/signup', 0.07, 0.01, 0.12],
        ['/blog/career-change', 0.07, 0.12, 0.08],
        ['/courses/project-management', 0.06, 0.05, 0.05],
        ['/faq', 0.05, 0.04, 0.06],
        ['/contact', 0.03, 0.02, 0.04]
      ],
      sources: [0.36, 0.2, 0.06, 0.03, 0.08, 0.05, 0.04, 0.06, 0.1, 0.02],
      countries: [0.7, 0.06, 0.04, 0.08, 0.02, 0.02, 0.02, 0.03, 0.02, 0.01],
      devices: [0.48, 0.47, 0.05],
      browsers: [0.34, 0.48, 0.05, 0.08, 0.04, 0.01],
      os: [0.33, 0.2, 0.27, 0.18, 0.02],
      goals: [0.045, 0.06, 0.08, 0.09],
      funnels: [
        [0.58, 0.21, 0.11, 0.045],
        [0.21, 0.06, 0.028]
      ]
    }
  ];

  // Ramadan (2025 and 2026), as offsets from today.
  var RAMADAN = [
    [offsetOf(2025, 2, 1), offsetOf(2025, 2, 30)],
    [offsetOf(2026, 1, 18), offsetOf(2026, 2, 19)]
  ];
  var FIRST_DAY = offsetOf(2025, 0, 1); // the calendar goes back to January 2025

  /* A rough world, only to lay the dots of the map: each shape is "longitude latitude, …". */
  var LAND = [
    // North America
    '-166 68, -156 71, -140 70, -128 70, -115 68, -95 72, -85 70, -80 63, -75 62, -65 60, -60 55, -56 52, -60 47, -66 44, -70 42, -74 40, -76 37, -76 35, -81 31, -80 26, -82 26, -84 30, -90 29, -94 29, -97 27, -97 22, -95 19, -90 21, -87 21, -88 16, -84 15, -83 10, -80 8, -78 8, -80 9, -86 12, -92 14, -96 16, -105 20, -106 23, -110 24, -112 29, -114 31, -117 32, -120 34, -123 38, -124 42, -124 47, -128 51, -132 55, -138 59, -146 61, -152 59, -158 57, -164 55, -162 59, -166 62, -164 65',
    // Greenland
    '-73 78, -60 82, -30 83, -20 80, -18 75, -22 70, -32 68, -40 65, -44 60, -50 62, -54 67, -58 72, -66 76',
    // South America
    '-80 9, -75 11, -72 12, -64 10, -60 8, -52 5, -50 1, -44 -2, -35 -5, -35 -9, -39 -14, -40 -20, -42 -23, -48 -26, -49 -29, -53 -33, -58 -35, -57 -38, -62 -39, -65 -42, -66 -47, -69 -51, -68 -54, -72 -54, -75 -50, -74 -44, -73 -38, -72 -30, -71 -24, -70 -18, -76 -14, -79 -8, -81 -4, -80 0, -78 2, -77 7',
    // Europe
    '-9 37, -9 43, -2 43.5, -1 46, -4 48, -1 49, 2 51, 5 53, 8 54, 8 57, 10 58, 12 56, 11 54, 14 54, 20 55, 21 57, 24 59, 30 60, 23 61, 21 63, 25 65, 22 66, 17 62, 18 59, 16 56, 13 56, 12 58, 8 58, 5 59, 5 62, 10 64, 14 67, 18 70, 24 71, 30 70, 40 68, 44 67, 40 65, 45 62, 50 60, 55 55, 50 48, 47 45, 40 47, 38 45, 35 45, 33 45, 30 46, 29 44, 28 42, 26 41, 24 40, 23 37, 21 39, 19 42, 16 43, 14 45, 12 44, 16 41, 16 38, 12 38, 10 44, 7 44, 3 43, 3 42, 0 40, 0 38, -2 37, -5 36',
    // Great Britain
    '-5.5 50, 1.5 51, 1.7 52.8, 0 54, -1.5 55.5, -2 57.5, -3 58.6, -5 58.6, -6 57, -5 55, -3 54.5, -4.5 53, -5 51.7',
    // Ireland
    '-10 51.5, -6 52, -6 54.5, -8 55.2, -10 54',
    // Iceland
    '-24 64, -22 66, -15 66.5, -13 65, -18 63.4',
    // Africa
    '-17 21, -16 24, -13 28, -10 30, -9 33, -6 36, 0 36, 5 37, 10 37, 11 33, 15 32, 20 31, 25 32, 30 31, 32 31, 34 28, 33 24, 36 22, 38 18, 40 15, 43 12, 45 10.5, 51 11.5, 50 8, 45 2, 41 -2, 40 -6, 39 -10, 40 -15, 35 -20, 35 -24, 32 -28, 28 -33, 20 -35, 18 -32, 15 -27, 12 -18, 12 -13, 13 -8, 12 -5, 9 -1, 9 4, 6 4, 2 6, -5 5, -8 4, -12 7, -15 11, -17 14',
    // Madagascar
    '44 -13, 49.5 -12, 50 -16, 47 -25, 44 -24, 43.5 -20',
    // Arabia and the Levant
    '34.5 28, 35 30, 35.5 33, 36 35, 36 36.5, 40 37, 44 37, 46 33, 48 30, 48.5 29.5, 50 27, 51 26, 51.5 25, 51.3 24.3, 54 24.2, 56 25, 56.3 26.3, 57 24, 59.8 22.5, 58.5 20.5, 57 18.8, 55 17.5, 52 16, 48 14, 45 13, 43.5 12.7, 43 14, 42.5 16, 40 19, 39 21.5, 37 25, 36 26, 35 28',
    // Asia
    '26 40, 27 42, 29 41.5, 33 42, 37 41, 41.5 41.5, 41.5 43, 47 43, 49 46, 53 47, 54 51, 60 51, 60 55, 56 56, 50 60, 45 62, 40 65, 44 67, 45 68, 55 68, 60 70, 68 73, 73 72, 80 73, 87 75, 100 78, 110 77, 113 74, 125 73, 140 73, 150 72, 160 70, 170 70, 180 69, 180 65, 175 64, 178 62, 172 60, 163 58, 162 55, 156 51, 156 58, 160 61, 155 62, 143 59, 137 54, 141 52, 140 48, 136 44, 133 43, 130 42, 129 40, 128 38, 126 37, 126 35, 129 35, 129 37.5, 127 39, 124 40, 121 40, 122 37, 119 37, 120 35, 121 32, 122 30, 120 26, 117 23, 113 22, 110 21, 108 21.5, 106 20, 106 18, 109 15, 109 12, 107 10.5, 105 8.6, 103 10, 101 13, 100 11, 99 8, 101 6.5, 103.5 1.5, 102 2, 100 4.5, 98.5 8, 98 10, 98 14, 97.5 16.5, 94.5 16, 94 19, 92 21, 91 22.5, 89 22, 86.5 20, 84 18, 81 15.5, 80 13, 80 10, 77.5 8, 76.5 9, 74.5 14, 73 18, 72.8 21, 70 21, 68.5 23.5, 66.5 25.5, 61.5 25.2, 57.5 25.8, 56.5 27, 54 26.8, 51.5 27.8, 50 30, 48 30, 46 33, 44 37, 40 37, 36 36.5, 36 36, 30 36.2, 27 37, 26 39',
    // Japan
    '130 31, 131 34, 133 35.5, 136 36, 139 38, 140 41, 142 43, 145 44, 144 42, 142 40, 141 38, 140.5 35.5, 139 34.8, 136 33.5, 132 32.5',
    // The Philippines
    '120 18, 122 18.5, 122 14, 124 12, 126 9, 126 7, 124 6.5, 122 7, 123 10, 121 13, 120 15',
    // Sri Lanka
    '80 6, 81.8 7, 81 9.8, 79.8 8.5',
    // Sumatra
    '95 5.5, 98 4, 104 -2, 106 -6, 104 -5.5, 100 -1, 97 2',
    // Java
    '105 -6.5, 114.5 -7.5, 114.5 -8.7, 106 -7.5',
    // Borneo
    '109 1.5, 111 2, 116 7, 119 5, 118 1, 116 -3.5, 110 -3, 109 -1',
    // Sulawesi
    '119 -5.5, 120 1, 124 1.5, 121 -1, 123 -5',
    // New Guinea
    '131 -1, 135 -3, 141 -2.6, 147 -6, 150 -10.5, 143 -9, 138 -8, 134 -4',
    // Australia
    '114 -22, 114 -26, 115 -34, 118 -35, 124 -34, 129 -31.5, 132 -32, 135 -35, 138 -35, 140 -38, 146 -39, 150 -37, 153 -31, 153 -25, 150 -22, 146 -19, 145 -15, 142.5 -10.7, 141.5 -13, 141 -17, 136 -15, 137 -12, 131 -11.5, 129 -15, 126 -14, 122 -17, 121 -19.5, 117 -20.5',
    // Tasmania
    '145 -41, 148 -41, 148 -43, 146 -43.5',
    // New Zealand (north)
    '173 -35, 175 -37, 178 -37.5, 177 -39, 175 -41.5, 174 -39.5, 174 -37',
    // New Zealand (south)
    '172.5 -40.5, 174 -41.5, 171 -44, 169 -46.5, 166.5 -46, 168 -44, 171 -42',
    // Cuba
    '-85 22, -80 23.2, -75 20, -78 20.5, -82 22'
  ];
  // Seas inside the shapes above: Hudson Bay, the Caspian.
  var WATER = [
    '-94 59, -88 56, -82 55, -79 52, -77 56, -78 62, -86 64, -93 62',
    '47 45, 53 45, 54 41, 53 37, 50 37, 49 40'
  ];
  var landPath = null; // the dots of the map, made once

  // What the example remembers between drawings (only where it can be used): what was last on screen, so entrance
  // motion plays when something changed and not on every redraw.
  var SEEN = {};
  var gradients = 0;
  var hourCache = {};

  var TEXT = {
    ar: {
      sites: [
        ['متجر نخلة للتمور', 'ن'],
        ['رواق الإخبارية', 'ر'],
        ['أكاديمية مسار', 'م']
      ],
      pages: ['نظرة عامة', 'مباشر', 'مسارات التحويل', 'الإعدادات'],
      ui: {
        nav: 'أقسام اللوحة',
        menu: 'القائمة',
        close: 'إغلاق',
        sites: 'مواقعك',
        siteSettings: 'إعدادات الموقع',
        range: 'الفترة',
        compare: 'قارن بالفترة السابقة',
        segment: 'الشريحة',
        filter: 'مرشّح',
        filterTitle: 'رشّح الزيارات حسب',
        clearAll: 'امسح الكل',
        removeFilter: 'أزل المرشّح: {name}',
        export: 'صدّر CSV',
        exporting: 'جارٍ التصدير…',
        preparing: 'نجهّز الملف',
        current: 'هذه الفترة',
        previous: 'الفترة السابقة',
        vsPrev: 'عن الفترة السابقة',
        interval: 'التجميع',
        chart: 'مخطط',
        chartHint: 'حرّك المؤشر فوق المخطط أو استخدم الأسهم.',
        showAll: 'عرض الكل',
        showLess: 'عرض أقل',
        visitors: 'الزوار',
        hours: ['{h} ص', '{h} م'],
        apply: 'طبّق',
        cancel: 'إلغاء',
        prevMonth: 'الشهر السابق',
        nextMonth: 'الشهر التالي',
        pickStart: 'اختر يوم البداية',
        pickEnd: 'ثم اختر يوم النهاية',
        yesterday: 'أمس',
        required: 'هذا الحقل مطلوب.',
        badEmail: 'اكتب بريدًا صحيحًا، مثل name@example.com',
        taken: 'يوجد هدف بهذا الاسم.',
        undo: 'تراجع',
        save: 'احفظ التغييرات',
        noData: 'لا زيارات هنا في هذه الفترة.',
        updated: 'يتحدّث كل بضع ثوانٍ'
      },
      now: ['{n} زائر الآن', '{n} زائران الآن', '{n} زوار الآن', '{n} زائرًا الآن', '{n} زائر الآن'],
      ranges: ['اليوم', 'آخر 7 أيام', 'آخر 30 يومًا', 'آخر 12 شهرًا', 'فترة مخصّصة'],
      intervals: ['بالساعة', 'باليوم', 'بالأسبوع', 'بالشهر'],
      byInterval: ['حسب الساعة', 'حسب اليوم', 'حسب الأسبوع', 'حسب الشهر'],
      kpis: ['الزوار', 'مشاهدات الصفحات', 'معدل الارتداد', 'مدة الزيارة', 'التحويلات'],
      chartTitle: '{metric} {interval}',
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
      monthsShort: [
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
      days: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      daysShort: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
      dates: {
        day: '{d} {m}',
        dayYear: '{d} {m} {y}',
        full: '{w}، {d} {m}',
        hour: '{w}، {d} {m}، {h}',
        week: 'أسبوع {d} {m}',
        month: '{m} {y}',
        range: '{a} – {b}'
      },
      duration: ['{m} د {s} ث', '{s} ث'],
      dims: { page: 'الصفحة', source: 'المصدر', country: 'الدولة', device: 'الجهاز', browser: 'المتصفح', os: 'النظام' },
      segments: [
        ['كل الزوار', 'بلا شريحة'],
        ['الزوار الجدد', 'أول زيارة لهم'],
        ['الزوار العائدون', 'زاروا الموقع من قبل'],
        ['زوار الجوال', 'من الهواتف فقط'],
        ['زوار الحملات', 'وصلوا من رابط حملة']
      ],
      sources: {
        google: ['جوجل', 'ج'],
        direct: ['مباشر، بلا مصدر', 'م'],
        instagram: ['إنستغرام', 'إ'],
        snapchat: ['سناب شات', 'س'],
        x: ['إكس (تويتر)', 'X'],
        whatsapp: ['واتساب', 'و'],
        tiktok: ['تيك توك', 'ت'],
        newsletter: ['النشرة البريدية', 'ن'],
        ads: ['إعلانات جوجل', 'ع'],
        bing: ['بينغ', 'ب']
      },
      channels: { search: 'البحث', direct: 'مباشر', social: 'التواصل الاجتماعي', email: 'البريد', paid: 'الإعلانات' },
      countries: {
        sa: 'السعودية',
        ae: 'الإمارات',
        kw: 'الكويت',
        eg: 'مصر',
        qa: 'قطر',
        bh: 'البحرين',
        om: 'عُمان',
        jo: 'الأردن',
        us: 'الولايات المتحدة',
        gb: 'المملكة المتحدة'
      },
      devices: { mobile: 'جوال', desktop: 'حاسوب', tablet: 'جهاز لوحي' },
      browsers: {
        safari: 'سفاري',
        chrome: 'كروم',
        samsung: 'متصفح سامسونج',
        edge: 'إيدج',
        firefox: 'فايرفوكس',
        other: 'متصفحات أخرى'
      },
      os: { ios: 'آي أو إس', android: 'أندرويد', windows: 'ويندوز', macos: 'ماك', linux: 'لينكس' },
      panels: {
        pages: ['الصفحات', ['الأكثر زيارة', 'صفحات الدخول', 'صفحات الخروج']],
        sources: ['مصادر الزيارات', ['المصادر', 'القنوات']],
        countries: ['الدول', 'خريطة الزوار حسب الدولة'],
        devices: ['الأجهزة', ['الأجهزة', 'المتصفحات', 'الأنظمة']],
        funnel: 'كل المسارات',
        goals: ['الأهداف', 'أدِر الأهداف', 'الهدف', 'التحويلات', 'المعدل'],
        channel: 'القناة'
      },
      goals: [
        [
          ['إتمام شراء', 0],
          ['إضافة إلى السلة', 0],
          ['تواصل عبر واتساب', 0],
          ['زيارة صفحة الدفع', 1]
        ],
        [
          ['اشتراك في النشرة', 0],
          ['تشغيل حلقة بودكاست', 0],
          ['مشاركة مقال', 0],
          ['زيارة صفحة النشرة', 1]
        ],
        [
          ['تسجيل في دورة', 0],
          ['بدء تجربة مجانية', 0],
          ['تنزيل خطة الدورة', 0],
          ['زيارة صفحة الأسعار', 1]
        ]
      ],
      kinds: ['حدث مخصّص', 'زيارة صفحة'],
      funnels: [
        [
          ['مسار الشراء', ['زار المتجر', 'شاهد منتجًا', 'أضاف إلى السلة', 'بدأ الدفع', 'أتمّ الشراء']],
          ['صناديق الهدايا', ['زار صفحة الهدايا', 'اختار صندوقًا', 'كتب بطاقة الإهداء', 'أتمّ الشراء']]
        ],
        [
          ['الاشتراك في النشرة', ['قرأ مقالًا', 'قرأ مقالين أو أكثر', 'فتح صفحة النشرة', 'اشترك']],
          ['البودكاست', ['زار صفحة البودكاست', 'شغّل حلقة', 'استمع 10 دقائق']]
        ],
        [
          ['التسجيل في دورة', ['زار صفحة دورة', 'فتح الأسعار', 'بدأ التسجيل', 'دفع الرسوم']],
          ['التجربة المجانية', ['زار صفحة الأسعار', 'بدأ التجربة', 'أنهى أول درس']]
        ]
      ],
      realtime: {
        lead: 'من على الموقع في هذه اللحظة.',
        minutes: 'مشاهدات الصفحات في الدقيقة',
        ago: 'قبل 30 دقيقة',
        nowWord: 'الآن',
        last30: 'آخر 30 دقيقة: {n} مشاهدة',
        pages: 'مفتوحة الآن',
        sources: 'مصادر الآن',
        countries: 'دول الآن',
        feed: 'آخر الزيارات',
        secs: 'قبل {n} ث',
        mins: 'قبل {n} د',
        cities: [
          'الرياض',
          'جدة',
          'الدمام',
          'مكة المكرمة',
          'المدينة المنورة',
          'الخبر',
          'أبها',
          'دبي',
          'الكويت',
          'القاهرة'
        ]
      },
      funnel: {
        lead: 'أين يتوقف زوارك قبل أن يُكملوا.',
        pick: 'اختر المسار',
        entered: 'دخلوا المسار',
        completed: 'أكملوه',
        rate: 'معدل التحويل',
        ofFirst: '{p} من بداية المسار',
        dropped: 'غادر {p}',
        kept: 'تابع {p}',
        biggest: 'أكبر تسرّب بين «{a}» و«{b}»: غادر {p} من الزوار.',
        detail: 'من «{a}» إلى «{b}»: تابع {n} زائر وغادر {m}.',
        first: '{n} زائر بدؤوا المسار في هذه الفترة.',
        head: ['الخطوة', 'الزوار', 'تابعوا', 'غادروا'],
        steps: 'خطوات المسار'
      },
      settings: {
        title: 'إعدادات الموقع',
        tabs: ['عام', 'شيفرة التتبع', 'الأهداف', 'الفريق'],
        general: {
          name: 'اسم الموقع',
          domain: 'النطاق',
          zone: 'المنطقة الزمنية',
          zones: ['الرياض (GMT+3)', 'دبي (GMT+4)', 'القاهرة (GMT+2)'],
          switches: [
            ['لوحة عامة', 'يرى هذه الأرقام كل من معه الرابط.'],
            ['تقرير أسبوعي بالبريد', 'ملخّص كل أحد صباحًا.'],
            ['استثنِ زياراتي', 'لا تُحسب زياراتك من هذا المتصفح.']
          ]
        },
        tracking: {
          lead: ['ضع هذا السطر داخل وسم', '<head>', 'في كل صفحات موقعك. لا يضع ملفات ارتباط ولا يجمع بيانات شخصية.'],
          label: 'شيفرة التتبع',
          copy: 'انسخ الشيفرة',
          copied: 'نُسخت',
          options: [
            ['الروابط الخارجية', 'نقرات الروابط التي تقود إلى مواقع أخرى.'],
            ['تنزيل الملفات', 'ملفات PDF والجداول وغيرها.'],
            ['روابط فيها #', 'للمواقع ذات الصفحة الواحدة.']
          ],
          verify: 'تحقّق من التثبيت',
          checking: 'نتحقّق…',
          ok: 'التثبيت سليم: وصلت آخر زيارة قبل 12 ثانية.'
        },
        goals: {
          lead: 'ما تعدّه نجاحًا: شراء، تسجيل، نقرة.',
          name: 'اسم الهدف',
          kind: 'النوع',
          add: 'أضف الهدف',
          remove: 'احذف الهدف: {name}',
          count: '{n} تحويل في آخر 30 يومًا',
          empty: 'لا أهداف بعد. أضف أول هدف.'
        },
        team: {
          lead: 'من يرى لوحة هذا الموقع، وما يستطيع فعله.',
          members: [
            ['فيصل القحطاني', 'ف', 'faisal@example.com'],
            ['سارة الحربي', 'س', 'sara@example.com'],
            ['عبدالرحمن الشهري', 'ع', 'abdulrahman@example.com']
          ],
          you: 'أنت',
          roles: ['مالك', 'مدير', 'مشاهد'],
          role: 'الدور',
          email: 'البريد الإلكتروني',
          invite: 'أرسل الدعوة',
          inviteTitle: 'ادعُ عضوًا',
          pending: 'بانتظار القبول',
          revoke: 'ألغِ دعوة {name}',
          remove: 'أزل {name}',
          roleOf: 'دور {name}'
        }
      },
      empty: [
        'لا زيارات تطابق هذه المرشّحات',
        'لم نجد زيارات في هذه الفترة بهذه الشروط. جرّب فترة أطول أو أزل أحد المرشّحات.',
        'امسح المرشّحات'
      ],
      toasts: {
        saved: 'حُفظت الإعدادات',
        exported: 'الملف جاهز في التنزيلات:',
        goalAdded: 'أُضيف الهدف',
        goalRemoved: 'حُذف الهدف',
        invited: 'أُرسلت الدعوة',
        revoked: 'أُلغيت الدعوة',
        removed: 'أُزيل العضو من الفريق',
        verified: 'التثبيت سليم'
      }
    },
    en: {
      sites: [
        ['Nakhla Dates', 'N'],
        ['Rewaq News', 'R'],
        ['Masar Academy', 'M']
      ],
      pages: ['Overview', 'Realtime', 'Funnels', 'Settings'],
      ui: {
        nav: 'Dashboard sections',
        menu: 'Menu',
        close: 'Close',
        sites: 'Your sites',
        siteSettings: 'Site settings',
        range: 'Period',
        compare: 'Compare to previous period',
        segment: 'Segment',
        filter: 'Filter',
        filterTitle: 'Filter visits by',
        clearAll: 'Clear all',
        removeFilter: 'Remove filter: {name}',
        export: 'Export CSV',
        exporting: 'Exporting…',
        preparing: 'Preparing the file',
        current: 'This period',
        previous: 'Previous period',
        vsPrev: 'vs the previous period',
        interval: 'Interval',
        chart: 'chart',
        chartHint: 'Move the pointer over the chart or use the arrow keys.',
        showAll: 'Show all',
        showLess: 'Show less',
        visitors: 'Visitors',
        hours: ['{h} AM', '{h} PM'],
        apply: 'Apply',
        cancel: 'Cancel',
        prevMonth: 'Previous month',
        nextMonth: 'Next month',
        pickStart: 'Pick the first day',
        pickEnd: 'Now pick the last day',
        yesterday: 'Yesterday',
        required: 'This field is required.',
        badEmail: 'Type a valid email, like name@example.com',
        taken: 'There is already a goal with this name.',
        undo: 'Undo',
        save: 'Save changes',
        noData: 'No visits here in this period.',
        updated: 'Updates every few seconds'
      },
      now: ['{n} visitor now', '{n} visitors now', '{n} visitors now', '{n} visitors now', '{n} visitors now'],
      ranges: ['Today', 'Last 7 days', 'Last 30 days', 'Last 12 months', 'Custom range'],
      intervals: ['Hourly', 'Daily', 'Weekly', 'Monthly'],
      byInterval: ['by hour', 'by day', 'by week', 'by month'],
      kpis: ['Visitors', 'Page views', 'Bounce rate', 'Visit duration', 'Conversions'],
      chartTitle: '{metric} {interval}',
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
      monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      daysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
      dates: {
        day: '{m} {d}',
        dayYear: '{m} {d}, {y}',
        full: '{w}, {m} {d}',
        hour: '{w}, {m} {d}, {h}',
        week: 'Week of {m} {d}',
        month: '{m} {y}',
        range: '{a} – {b}'
      },
      duration: ['{m}m {s}s', '{s}s'],
      dims: { page: 'Page', source: 'Source', country: 'Country', device: 'Device', browser: 'Browser', os: 'System' },
      segments: [
        ['All visitors', 'No segment'],
        ['New visitors', 'Their first visit'],
        ['Returning visitors', 'Visited the site before'],
        ['Mobile visitors', 'Phones only'],
        ['Campaign visitors', 'Came from a campaign link']
      ],
      sources: {
        google: ['Google', 'G'],
        direct: ['Direct / none', 'D'],
        instagram: ['Instagram', 'I'],
        snapchat: ['Snapchat', 'S'],
        x: ['X (Twitter)', 'X'],
        whatsapp: ['WhatsApp', 'W'],
        tiktok: ['TikTok', 'T'],
        newsletter: ['Newsletter', 'N'],
        ads: ['Google Ads', 'A'],
        bing: ['Bing', 'B']
      },
      channels: { search: 'Search', direct: 'Direct', social: 'Social', email: 'Email', paid: 'Paid ads' },
      countries: {
        sa: 'Saudi Arabia',
        ae: 'United Arab Emirates',
        kw: 'Kuwait',
        eg: 'Egypt',
        qa: 'Qatar',
        bh: 'Bahrain',
        om: 'Oman',
        jo: 'Jordan',
        us: 'United States',
        gb: 'United Kingdom'
      },
      devices: { mobile: 'Mobile', desktop: 'Desktop', tablet: 'Tablet' },
      browsers: {
        safari: 'Safari',
        chrome: 'Chrome',
        samsung: 'Samsung Internet',
        edge: 'Edge',
        firefox: 'Firefox',
        other: 'Other browsers'
      },
      os: { ios: 'iOS', android: 'Android', windows: 'Windows', macos: 'macOS', linux: 'Linux' },
      panels: {
        pages: ['Pages', ['Top pages', 'Entry pages', 'Exit pages']],
        sources: ['Sources', ['Sources', 'Channels']],
        countries: ['Countries', 'Map of visitors by country'],
        devices: ['Devices', ['Devices', 'Browsers', 'Systems']],
        funnel: 'All funnels',
        goals: ['Goals', 'Manage goals', 'Goal', 'Conversions', 'Rate'],
        channel: 'Channel'
      },
      goals: [
        [
          ['Purchase', 0],
          ['Add to cart', 0],
          ['WhatsApp chat', 0],
          ['Visit /checkout', 1]
        ],
        [
          ['Newsletter signup', 0],
          ['Podcast play', 0],
          ['Article share', 0],
          ['Visit /newsletter', 1]
        ],
        [
          ['Course signup', 0],
          ['Free trial start', 0],
          ['Syllabus download', 0],
          ['Visit /pricing', 1]
        ]
      ],
      kinds: ['Custom event', 'Page visit'],
      funnels: [
        [
          ['Purchase', ['Visited the store', 'Viewed a product', 'Added to cart', 'Started checkout', 'Purchased']],
          ['Gift boxes', ['Visited gift boxes', 'Chose a box', 'Wrote the gift card', 'Purchased']]
        ],
        [
          ['Newsletter', ['Read an article', 'Read two or more', 'Opened the newsletter page', 'Subscribed']],
          ['Podcast', ['Visited the podcast page', 'Played an episode', 'Listened 10 minutes']]
        ],
        [
          ['Course signup', ['Visited a course', 'Opened pricing', 'Started signup', 'Paid']],
          ['Free trial', ['Visited pricing', 'Started the trial', 'Finished the first lesson']]
        ]
      ],
      realtime: {
        lead: 'Who is on the site right now.',
        minutes: 'Page views per minute',
        ago: '30 minutes ago',
        nowWord: 'Now',
        last30: 'Last 30 minutes: {n} page views',
        pages: 'Open now',
        sources: 'Sources now',
        countries: 'Countries now',
        feed: 'Latest visits',
        secs: '{n}s ago',
        mins: '{n}m ago',
        cities: ['Riyadh', 'Jeddah', 'Dammam', 'Makkah', 'Madinah', 'Khobar', 'Abha', 'Dubai', 'Kuwait City', 'Cairo']
      },
      funnel: {
        lead: 'Where your visitors stop before they finish.',
        pick: 'Pick a funnel',
        entered: 'Entered the funnel',
        completed: 'Completed it',
        rate: 'Conversion rate',
        ofFirst: '{p} of the start',
        dropped: '{p} left',
        kept: '{p} went on',
        biggest: 'The biggest drop is between “{a}” and “{b}”: {p} of the visitors left.',
        detail: 'From “{a}” to “{b}”: {n} visitors went on and {m} left.',
        first: '{n} visitors started the funnel in this period.',
        head: ['Step', 'Visitors', 'Went on', 'Left'],
        steps: 'Funnel steps'
      },
      settings: {
        title: 'Site settings',
        tabs: ['General', 'Tracking code', 'Goals', 'Team'],
        general: {
          name: 'Site name',
          domain: 'Domain',
          zone: 'Time zone',
          zones: ['Riyadh (GMT+3)', 'Dubai (GMT+4)', 'Cairo (GMT+2)'],
          switches: [
            ['Public dashboard', 'Anyone with the link sees these numbers.'],
            ['Weekly email report', 'A summary every Sunday morning.'],
            ['Exclude my visits', 'Your visits from this browser are not counted.']
          ]
        },
        tracking: {
          lead: [
            'Put this line inside the',
            '<head>',
            'of every page of your site. It sets no cookies and collects no personal data.'
          ],
          label: 'Tracking code',
          copy: 'Copy the code',
          copied: 'Copied',
          options: [
            ['Outbound links', 'Clicks on links that lead to other sites.'],
            ['File downloads', 'PDF files, spreadsheets and more.'],
            ['Links with #', 'For single-page sites.']
          ],
          verify: 'Check the installation',
          checking: 'Checking…',
          ok: 'Installed correctly: the last visit arrived 12 seconds ago.'
        },
        goals: {
          lead: 'What you count as success: a purchase, a signup, a click.',
          name: 'Goal name',
          kind: 'Type',
          add: 'Add goal',
          remove: 'Delete goal: {name}',
          count: '{n} conversions in the last 30 days',
          empty: 'No goals yet. Add your first one.'
        },
        team: {
          lead: 'Who sees this site’s dashboard, and what they can do.',
          members: [
            ['Faisal Alqahtani', 'F', 'faisal@example.com'],
            ['Sara Alharbi', 'S', 'sara@example.com'],
            ['Abdulrahman Alshehri', 'A', 'abdulrahman@example.com']
          ],
          you: 'You',
          roles: ['Owner', 'Admin', 'Viewer'],
          role: 'Role',
          email: 'Email',
          invite: 'Send invite',
          inviteTitle: 'Invite a member',
          pending: 'Waiting to accept',
          revoke: 'Cancel the invite to {name}',
          remove: 'Remove {name}',
          roleOf: 'Role of {name}'
        }
      },
      empty: [
        'No visits match these filters',
        'We found no visits in this period with these conditions. Try a longer period or remove a filter.',
        'Clear filters'
      ],
      toasts: {
        saved: 'Settings saved',
        exported: 'The file is ready in your downloads:',
        goalAdded: 'Goal added',
        goalRemoved: 'Goal deleted',
        invited: 'Invite sent',
        revoked: 'Invite cancelled',
        removed: 'Member removed from the team',
        verified: 'Installed correctly'
      }
    }
  };

  var CSS = [
    // Plain keys and fields take the scene's look; the recipe button keeps its own (low specificity on purpose).
    ':where(.an, .an-l) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.an, .an-l) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.an, .an-l) button:disabled { cursor: not-allowed; }',
    ':where(.an, .an-l) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.an [hidden], .an-l [hidden] { display: none !important; }',
    '.an-vh { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.an { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; min-block-size: 40rem; background: var(--color-surface); }',
    // Small icons inside keys keep the text's size and drop the identity's frame.
    '.an-plain .hw-icon, .an-pick .hw-icon, .an-chip .hw-icon, .an-opt .hw-icon, .an-link .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.an-down .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .an-down .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.an-back .hw-icon { transform: rotate(180deg); }',
    '.scene[dir="rtl"] .an-flip { transform: scaleX(-1); }',
    // The top bar.
    '.an-top { position: relative; z-index: 7; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); padding-block: var(--space-2); padding-inline: var(--space-5); background: var(--color-background); border-block-end: 1px solid var(--color-border); }',
    '.an-brand { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; }',
    '.an-brand > span:last-child { overflow-wrap: anywhere; }',
    '.an-mark { display: inline-flex; align-items: end; gap: 2px; flex: none; inline-size: 1.6rem; block-size: 1.6rem; padding: 5px; border-radius: var(--radius-md); background: var(--color-primary); }',
    '.an-mark > span { flex: 1; border-radius: 1px; background: var(--color-on-primary); }',
    '.an-mark > span:nth-child(1) { block-size: 45%; } .an-mark > span:nth-child(2) { block-size: 75%; } .an-mark > span:nth-child(3) { block-size: 100%; }',
    '.an-sitewrap { position: relative; min-inline-size: 0; }',
    '.an-site { display: inline-flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-md); transition: background-color 0.15s; }',
    '.an-site:hover, .an-site[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.an-site-text { display: grid; min-inline-size: 0; line-height: 1.25; }',
    '.an-site-text strong { font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.an-site-text small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.an-fav { display: inline-grid; place-items: center; flex: none; inline-size: 1.75rem; block-size: 1.75rem; border-radius: var(--radius-sm); font-weight: 700; font-size: var(--sc-small); }',
    '.an-fav[data-tone="0"], .an-badge[data-tone="0"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.an-fav[data-tone="1"], .an-badge[data-tone="1"] { color: color-mix(in srgb, var(--color-secondary) 70%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-background)); }',
    '.an-fav[data-tone="2"], .an-badge[data-tone="2"] { color: color-mix(in srgb, var(--color-success) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); }',
    '.an-badge[data-tone="3"] { color: color-mix(in srgb, var(--color-warning) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-background)); }',
    '.an-badge[data-tone="4"] { color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-background)); }',
    '.an-nav { display: flex; flex-wrap: wrap; gap: 2px; }',
    '.an-nav > button { padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; transition: background-color 0.15s, color 0.15s; }',
    '.an-nav > button:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.an-nav > button[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.an-live { display: inline-flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid color-mix(in srgb, var(--color-success) 40%, var(--color-border)); border-radius: var(--radius-full); font-size: var(--sc-small); white-space: nowrap; transition: background-color 0.15s; }',
    '.an-live:hover { background: color-mix(in srgb, var(--color-success) 8%, transparent); }',
    '.an-live strong, .an-livebig strong { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    // The live marker is the chart style's (ctx.liveMark); a badge is its own pill, so the key drops its edge.
    '.an-live[data-mark="badge"] { border-color: transparent; }',
    '.an-bump { animation: an-bump 0.35s ease-out; }',
    '@keyframes an-bump { from { transform: translateY(-3px); opacity: 0.4; } }',
    '.an-icon { display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-md); color: var(--color-muted-text); border: 1px solid var(--color-border); transition: background-color 0.15s, color 0.15s; }',
    '.an-icon:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    // The key is the icon's frame: an identity whose icons sit in a circle or a square draws them bare here, so the
    // frame is not doubled and the icon does not stand out of the key.
    '.an-icon .hw-icon { inline-size: 1.25rem; block-size: 1.25rem; padding: 0; background: none; border: 0; }',
    '.an-menu { display: none; }',
    // The bar of period, comparison, segment, filters and export.
    '.an-bar { position: relative; z-index: 6; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-5); background: color-mix(in srgb, var(--color-surface) 94%, transparent); border-block-end: 1px solid var(--color-border); }',
    '.an-popwrap { position: relative; }',
    '.an-pick { display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3); min-block-size: 2.25rem; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; transition: border-color 0.15s, box-shadow 0.15s; }',
    '.an-pick:hover, .an-pick[aria-expanded="true"] { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 14%, transparent); }',
    '.an-pick > .hw-icon:first-child { color: var(--color-muted-text); }',
    '.an-cmp { display: inline-flex; align-items: center; gap: var(--space-2); padding-inline: var(--space-1); font-size: var(--sc-small); }',
    '.an-track { position: relative; flex: none; inline-size: 2.3em; block-size: 1.35em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color 0.2s; }',
    '.an-track::after { content: ""; position: absolute; inset-block-start: 0.18em; inset-inline-start: 0.18em; inline-size: 1em; block-size: 1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s ease-out; }',
    '[aria-checked="true"] > .an-track { background: var(--color-primary); }',
    '[aria-checked="true"] > .an-track::after { inset-inline-start: calc(100% - 1.18em); }',
    '.an-chips { display: contents; }',
    '.an-chip { display: inline-flex; align-items: center; gap: var(--space-1); max-inline-size: 100%; min-inline-size: 0; padding-block: 2px; padding-inline-start: var(--space-3); padding-inline-end: 2px; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-background)); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.an-chip[data-enter="true"] { animation: an-pop 0.2s ease-out; }',
    '.an-chip > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.an-chip b { font-weight: 700; }',
    '.an-chip > button { display: inline-grid; place-items: center; flex: none; inline-size: 1.6rem; block-size: 1.6rem; border-radius: 50%; }',
    '.an-chip > button:hover { background: color-mix(in srgb, var(--color-primary) 18%, transparent); }',
    '.an-link { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.an-export { margin-inline-start: auto; }',
    '.an-export .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .an-export .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    // Popovers under the keys of the bars.
    '.an-pop { position: absolute; z-index: 9; inset-block-start: calc(100% + 6px); inset-inline-start: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; inline-size: min(18rem, 88cqi); padding: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); font-weight: 400; }',
    '.an-pop[data-enter="true"] { animation: an-drop 0.18s ease-out; }',
    '@keyframes an-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '@keyframes an-pop { from { opacity: 0; transform: scale(0.94); } }',
    '.an-pop-title { padding-block: var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); font-weight: 700; }',
    '.an-pop hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.an-opt { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-md); text-align: start; transition: background-color 0.12s; }',
    '.an-opt:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.an-opt[aria-checked="true"], .an-opt[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, transparent); font-weight: 700; }',
    '.an-opt > span:not(.hw-icon):not(.an-fav):not(.an-badge) { display: grid; flex: 1; min-inline-size: 0; }',
    '.an-opt small { color: var(--color-muted-text); font-weight: 400; overflow-wrap: anywhere; }',
    '.an-opt > .an-tick { flex: none; inline-size: 1rem; color: var(--color-accent-text); }',
    '.an-opt b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.an-range-pop { inline-size: min(36rem, 92cqi); grid-template-columns: 11rem minmax(0, 1fr); align-items: start; gap: var(--space-3); }',
    '.an-range-pop[data-cal="false"] { inline-size: min(14rem, 88cqi); grid-template-columns: minmax(0, 1fr); }',
    '.an-presets { display: grid; gap: 2px; }',
    '.an-cal { display: grid; gap: var(--space-2); padding-inline-start: var(--space-3); border-inline-start: 1px solid var(--color-border); }',
    '.an-cal[data-enter="true"] { animation: an-drop 0.18s ease-out; }',
    '.an-cal-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.an-cal-head strong { font-family: var(--font-heading); }',
    '.an-cal-head button { display: inline-grid; place-items: center; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-md); }',
    '.an-cal-head button:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.an-cal-head button:disabled { opacity: 0.35; }',
    '.an-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; text-align: center; }',
    '.an-cal-grid > span { padding-block: var(--space-1); color: var(--color-muted-text); font-weight: 700; }',
    '.an-cal-grid > button { block-size: 2.1rem; border-radius: var(--radius-md); text-align: center; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; transition: background-color 0.12s; }',
    '.an-cal-grid > button:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.an-cal-grid > button[data-in="true"] { background: color-mix(in srgb, var(--color-primary) 14%, transparent); border-radius: 0; }',
    '.an-cal-grid > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-md); font-weight: 700; }',
    '.an-cal-grid > button[data-today="true"]:not([aria-pressed="true"]) { box-shadow: inset 0 0 0 1.5px var(--color-primary); }',
    '.an-cal-grid > button:disabled { opacity: 0.3; }',
    '.an-cal-note { margin: 0; color: var(--color-muted-text); }',
    '.an-cal-foot { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.an-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; line-height: 1.3; transition: background-color 0.15s; }',
    '.an-alt:hover:not(:disabled) { background: var(--color-surface); }',
    '.an-alt:disabled, .an .hw-btn:disabled { opacity: 0.5; }',
    '.an-alt[data-tone="primary"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.an-ftabs { display: flex; flex-wrap: wrap; gap: 2px; padding-block-end: var(--space-1); border-block-end: 1px solid var(--color-border); }',
    '.an-ftabs > button { padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); color: var(--color-muted-text); font-weight: 700; }',
    '.an-ftabs > button[aria-selected="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.an-pop-list { display: grid; gap: 2px; max-block-size: 15rem; overflow-y: auto; }',
    // The page.
    '.an-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-5); min-inline-size: 0; }',
    '.an-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.an-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; }',
    '.an-head p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.an-head bdi { font-family: var(--font-numerals); }',
    '.an-card { display: grid; grid-template-columns: minmax(0, 1fr); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); overflow: clip; }',
    // The numbers that pick the chart.
    '.an-kpis { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1px; background: var(--color-border); border-block-end: 1px solid var(--color-border); }',
    '.an-kpi { position: relative; display: grid; align-content: start; gap: 2px; min-inline-size: 0; padding-block: var(--space-3); padding-inline: var(--space-4); text-align: start; background: var(--color-background); transition: background-color 0.15s; }',
    '.an-kpi::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 0; block-size: 3px; background: transparent; transition: background-color 0.2s; }',
    '.an-kpi:hover { background: color-mix(in srgb, var(--color-on-surface) 3%, var(--color-background)); }',
    '.an-kpi[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.an-kpi[aria-pressed="true"]::before { background: var(--color-primary); }',
    '.an-kpi-name { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.an-kpi[aria-pressed="true"] .an-kpi-name { color: var(--color-accent-text); }',
    '.an-kpi strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.2; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.an-kpi-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-2); }',
    '.an-delta { display: inline-flex; align-items: center; gap: 2px; font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--color-muted-text); }',
    '.an-spark { flex: none; inline-size: 4.5rem; block-size: 1.5rem; overflow: visible; }',
    '.an-spark polyline { fill: none; stroke: color-mix(in srgb, var(--color-chart-1) 60%, var(--color-muted-text)); stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; }',
    '.an-kpi[aria-pressed="true"] .an-spark polyline { stroke: var(--color-chart-1); }',
    '.an-kpi-foot .hw-delta { font-size: var(--sc-small); font-weight: 700; }',
    '.an-kpi-foot .hw-delta[data-dir="flat"] { color: var(--color-muted-text); }',
    // The big chart.
    '.an-chart { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); }',
    '.an-chart-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.an-chart-head h3 { margin: 0; font-size: var(--sc-h3); }',
    '.an-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.an-legend > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.an-key { flex: none; inline-size: 1.1em; block-size: 3px; border-radius: 2px; background: var(--color-chart-1); }',
    '.an-key[data-prev="true"] { background: repeating-linear-gradient(90deg, var(--color-chart-2) 0 4px, transparent 4px 7px); }',
    '.an-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.an-seg > button { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.an-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.an-seg > button:disabled { opacity: 0.4; }',
    '.an-plotwrap { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: var(--space-2); padding-block-start: 0.6em; }',
    '.an-y { position: relative; block-size: 15rem; min-inline-size: 2.2em; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; line-height: 1; }',
    '.an-y > span { position: absolute; inset-inline-end: 0; transform: translateY(-50%); white-space: nowrap; }',
    // A full grid draws the quarters across the time too.
    '.an-plot { position: relative; block-size: 15rem; touch-action: pan-y; cursor: crosshair; border-radius: var(--radius-sm); background: linear-gradient(90deg, var(--chart-grid-x) 1px, transparent 1px) 0 0 / 25% 100%; }',
    '.an-plot:focus-visible { outline-offset: 4px; }',
    '.an-gl { position: absolute; inset-inline: 0; block-size: 0; border-block-start: 1px dashed var(--chart-grid); }',
    '.an-gl[data-base="true"] { border-block-start: 1px solid var(--color-control-border); }',
    '.an-svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; }',
    '.an-svg[data-draw="true"] { animation: an-reveal 0.6s ease-out both; }',
    '@keyframes an-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }',
    // The area under the line: none, or soft (the chart style).
    '.an-stop-a { stop-color: var(--color-chart-1); stop-opacity: calc(var(--chart-area) * 1.6); }',
    '.an-stop-b { stop-color: var(--color-chart-1); stop-opacity: 0; }',
    '.an-line { fill: none; stroke: var(--color-chart-1); stroke-width: var(--chart-stroke); stroke-linejoin: round; stroke-linecap: round; }',
    '.an-prev { fill: none; stroke: var(--color-chart-2); stroke-width: var(--chart-stroke); stroke-dasharray: 6 5; stroke-linecap: round; }',
    // Direct labels: the last value written at the line's end.
    '.an-end { position: absolute; z-index: 1; inset-inline-end: 0; transform: translateY(calc(-100% - 6px)); padding-inline: var(--space-1); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 85%, transparent); border-radius: var(--radius-sm); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; pointer-events: none; }',
    '.an-cross { position: absolute; inset-block: 0; inline-size: 0; border-inline-start: 1px solid color-mix(in srgb, var(--color-on-surface) 40%, transparent); pointer-events: none; }',
    '.an-dot { position: absolute; inline-size: 0.75rem; block-size: 0.75rem; margin-block-start: -0.375rem; margin-inline-start: -0.375rem; border-radius: 50%; background: var(--color-background); border: 2.5px solid var(--color-chart-1); box-shadow: var(--shadow-sm); pointer-events: none; }',
    '.an-dot[data-prev="true"] { border-color: var(--color-chart-2); }',
    '.an-tip { position: absolute; z-index: 3; inset-block-start: var(--space-1); display: grid; gap: 2px; inline-size: max-content; max-inline-size: min(15rem, 80%); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); line-height: 1.35; pointer-events: none; }',
    '.an-tip > strong { font-weight: 700; }',
    '.an-tip-row { display: flex; align-items: center; gap: var(--space-2); }',
    '.an-tip-row > b { margin-inline-start: auto; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.an-tip .an-key { background: var(--color-background); }',
    '.an-tip .an-key[data-prev="true"] { background: repeating-linear-gradient(90deg, var(--color-background) 0 4px, transparent 4px 7px); }',
    '.an-tip-change { opacity: 0.8; }',
    '.an-x { position: relative; grid-column: 2; block-size: 1.5em; margin-block-start: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    '.an-x > span { position: absolute; inset-block-start: 0; white-space: nowrap; }',
    '.an-hint { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Panels.
    '.an-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.an-panel { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); min-inline-size: 0; padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.an-panel[data-enter="true"] { animation: an-rise 0.35s ease-out both; }',
    '.an-grid > .an-panel[data-enter="true"]:nth-child(2) { animation-delay: 40ms; } .an-grid > .an-panel[data-enter="true"]:nth-child(3) { animation-delay: 80ms; } .an-grid > .an-panel[data-enter="true"]:nth-child(4) { animation-delay: 120ms; } .an-grid > .an-panel[data-enter="true"]:nth-child(n+5) { animation-delay: 160ms; }',
    '@keyframes an-rise { from { opacity: 0; transform: translateY(8px); } }',
    '.an-panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.an-panel h3 { margin: 0; font-size: var(--sc-h3); }',
    '.an-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--sc-small); }',
    '.an-tabs > button { padding-block: 2px; color: var(--color-muted-text); border-block-end: 2px solid transparent; transition: color 0.15s, border-color 0.15s; }',
    '.an-tabs > button:hover { color: var(--color-on-surface); }',
    '.an-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.an-cols { display: flex; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.an-rows { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3px; margin: 0; padding: 0; list-style: none; }',
    '.an-rows > li { min-inline-size: 0; }',
    '.an-row { position: relative; isolation: isolate; display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; min-block-size: 2.1rem; padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); font-size: var(--sc-small); text-align: start; }',
    '.an-fill { position: absolute; z-index: -1; inset-block: 0; inset-inline-start: 0; border-radius: inherit; background: color-mix(in srgb, var(--color-chart-1) 13%, transparent); transform-origin: 0 50%; transition: background-color 0.15s; }',
    '.scene[dir="rtl"] .an-fill, .scene[dir="rtl"] .an-bar-fill { transform-origin: 100% 50%; }',
    '.an-fill[data-grow="true"], .an-bar-fill[data-grow="true"] { animation: an-grow 0.45s ease-out both; }',
    '@keyframes an-grow { from { transform: scaleX(0); } }',
    'button.an-row:hover > .an-fill { background: color-mix(in srgb, var(--color-chart-1) 24%, transparent); }',
    'button.an-row[aria-pressed="true"] { box-shadow: inset 0 0 0 1.5px var(--color-primary); }',
    '.an-name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.an-row > b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.an-row > small { min-inline-size: 3em; color: var(--color-muted-text); text-align: end; font-variant-numeric: tabular-nums; }',
    '.an-badge { display: inline-grid; place-items: center; flex: none; inline-size: 1.7em; block-size: 1.7em; border-radius: var(--radius-sm); font-size: 0.78em; font-weight: 700; }',
    '.an-badge[data-flag="true"] { inline-size: 2.1em; block-size: 1.45em; border-radius: 3px; letter-spacing: 0.04em; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.an-path { font-family: var(--font-numerals); }',
    '.an-more { justify-self: start; }',
    '.an-stack { display: flex; gap: 2px; block-size: 0.6rem; overflow: hidden; border-radius: var(--radius-full); background: var(--color-surface); }',
    '.an-stack > span { block-size: 100%; }',
    '.an-tone-0 { background: var(--color-chart-1); } .an-tone-1 { background: var(--color-chart-2); } .an-tone-2 { background: var(--color-chart-3); } .an-tone-3 { background: var(--color-chart-4); } .an-tone-4 { background: var(--color-muted-text); }',
    '.an-swatch { flex: none; inline-size: 0.7em; block-size: 0.7em; border-radius: 3px; }',
    '.an-nodata { margin: 0; padding-block: var(--space-4); color: var(--color-muted-text); font-size: var(--sc-small); text-align: center; }',
    // The map and the donut.
    '.an-map { display: block; inline-size: 100%; block-size: auto; aspect-ratio: 350 / 136; }',
    '.an-split { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); align-items: center; }',
    '.an-side { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }',
    '.an-land { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 17%, transparent); stroke-width: 1.5; stroke-linecap: round; }',
    '.an-spot { fill: color-mix(in srgb, var(--color-chart-1) 50%, transparent); stroke: var(--color-chart-1); stroke-width: 0.5; cursor: pointer; transition: fill 0.15s; }',
    '.an-spot:hover, .an-spot[data-on="true"] { fill: var(--color-chart-1); }',
    '.an-ring { fill: none; stroke: var(--color-chart-1); stroke-width: 0.6; transform-box: fill-box; transform-origin: center; animation: an-ring 2.4s ease-out infinite; pointer-events: none; }',
    '@keyframes an-ring { from { transform: scale(0.8); opacity: 0.9; } to { transform: scale(2.4); opacity: 0; } }',
    '.an-donut-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); }',
    '.an-donut-row > .an-rows { flex: 1 1 11rem; min-inline-size: 0; }',
    '.an-donut { position: relative; flex: none; inline-size: 9rem; block-size: 9rem; margin-inline: auto; }',
    '.an-donut svg { inline-size: 100%; block-size: 100%; transform: rotate(-90deg); }',
    '.an-donut[data-enter="true"] svg { animation: an-spin 0.5s ease-out both; }',
    '@keyframes an-spin { from { transform: rotate(-200deg); opacity: 0; } }',
    '.an-donut circle { fill: none; stroke-width: 4; }',
    '.an-donut .an-hole { stroke: var(--color-surface); }',
    '.an-donut .an-c0 { stroke: var(--color-chart-1); } .an-donut .an-c1 { stroke: var(--color-chart-2); } .an-donut .an-c2 { stroke: var(--color-chart-3); }',
    '.an-donut-mid { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; line-height: 1.2; }',
    '.an-donut-mid strong { font-family: var(--font-numerals); font-size: var(--sc-body); font-variant-numeric: tabular-nums; }',
    '.an-donut-mid small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The funnel (a short one on the overview, a full one on its page).
    '.an-steps { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.an-steps > li { display: grid; gap: var(--space-1); }',
    '.an-steps-line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); }',
    '.an-steps-line b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.an-meter { display: block; position: relative; block-size: 0.55rem; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.an-bar-fill { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: inherit; background: var(--color-chart-1); transform-origin: 0 50%; }',
    '.an-drop { color: var(--color-danger); font-weight: 700; }',
    '.an-stats { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.an-stat { display: grid; gap: 2px; padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.an-stat > span { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.an-stat strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.2; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.an-cols-f { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: var(--space-2); align-items: end; }',
    '.an-fcol { display: grid; grid-template-rows: auto 12rem auto; gap: var(--space-2); min-inline-size: 0; padding: var(--space-2); border-radius: var(--radius-md); text-align: start; font-size: var(--sc-small); transition: background-color 0.15s; }',
    '.an-fcol:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.an-fcol[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 8%, transparent); box-shadow: inset 0 0 0 1.5px var(--color-primary); }',
    '.an-fcol-top { display: grid; min-inline-size: 0; }',
    '.an-fcol-top b { font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; }',
    '.an-fcol-top small { color: var(--color-muted-text); }',
    '.an-ftrack { position: relative; overflow: hidden; border-radius: var(--radius-md); background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-danger) 10%, transparent) 0 6px, transparent 6px 12px); }',
    '.an-ftrack > span { position: absolute; inset-inline: 0; inset-block-end: 0; border-radius: var(--chart-end) var(--chart-end) 0 0; background: var(--color-chart-1); transform-origin: 50% 100%; }',
    '.an-ftrack > span[data-grow="true"] { animation: an-up 0.5s ease-out both; }',
    '@keyframes an-up { from { transform: scaleY(0); } }',
    '.an-fcol-name { overflow-wrap: anywhere; font-weight: 700; }',
    '.an-fcol-drop { color: var(--color-danger); font-weight: 700; }',
    '.an-fcol-drop[data-first="true"] { color: var(--color-muted-text); font-weight: 400; }',
    '.an-fsteps-narrow { display: none; }',
    '.an-note { margin: 0; padding-block: var(--space-3); padding-inline: var(--space-4); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-warning) 40%, var(--color-background)); font-size: var(--sc-small); }',
    '.an-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.an-table th, .an-table td { padding-block: var(--space-2); padding-inline: var(--space-2); text-align: start; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; }',
    '.an-table th { color: var(--color-muted-text); font-weight: 700; }',
    '.an-table td:not(:first-child) { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; white-space: nowrap; }',
    // Realtime.
    '.an-livecard { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.an-livebig { display: grid; gap: var(--space-1); flex: 1 1 14rem; min-inline-size: 0; }',
    '.an-livebig > .hw-live { justify-self: start; font-size: var(--sc-small); font-weight: 700; }',
    '.an-livebig > strong { display: block; font-size: var(--sc-h1); line-height: 1.1; overflow-wrap: anywhere; }',
    '.an-livebig small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.an-mins { display: grid; gap: var(--space-1); flex: 2 1 18rem; min-inline-size: 0; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.an-mins svg { display: block; inline-size: 100%; block-size: 5.5rem; }',
    '.an-mins rect { fill: color-mix(in srgb, var(--color-chart-1) 45%, transparent); transition: block-size 0.3s; }',
    '.an-mins rect:last-child { fill: var(--color-chart-1); }',
    '.an-mins-axis { display: flex; justify-content: space-between; gap: var(--space-2); }',
    '.an-feed { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.an-feed > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.an-feed > li[data-new="true"] { animation: an-rise 0.35s ease-out; }',
    '.an-feed > li > span:nth-child(2) { flex: 1 1 8rem; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.an-feed small { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.an-feed .an-path { color: var(--color-accent-text); }',
    // Empty state.
    '.an-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-7); padding-inline: var(--space-4); text-align: center; }',
    '.an-empty[data-enter="true"] { animation: an-rise 0.3s ease-out both; }',
    '.an-empty-icon { display: grid; place-items: center; inline-size: 3.5rem; block-size: 3.5rem; border-radius: 50%; color: var(--color-muted-text); background: var(--color-surface); }',
    '.an-empty-icon .hw-icon { inline-size: 1.6rem; block-size: 1.6rem; padding: 0; background: none; border: 0; }',
    '.an-empty h3 { margin: 0; font-size: var(--sc-h3); }',
    '.an-empty p { margin: 0; max-inline-size: 30rem; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Settings.
    '.an-stabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.an-stabs > button { padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; }',
    '.an-stabs > button:hover { color: var(--color-on-surface); }',
    '.an-stabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.an-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-inline-size: 42rem; }',
    '.an-form .hw-btn { justify-self: start; }',
    '.an-row2 { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); align-items: end; }',
    '.an-field { display: grid; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.an-field > label { font-weight: 700; }',
    '.an-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.an-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.an-input[readonly] { color: var(--color-muted-text); background: var(--color-surface); }',
    '.an-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.an-error { color: var(--color-danger); }',
    '.an-hint2 { color: var(--color-muted-text); }',
    '.an-list { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.an-list > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); font-size: var(--sc-small); }',
    '.an-list > li + li { border-block-start: 1px solid var(--color-border); }',
    '.an-list > li[data-enter="true"] { animation: an-rise 0.3s ease-out both; }',
    '.an-list-text { display: grid; flex: 1 1 10rem; min-inline-size: 0; }',
    '.an-list-text small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.an-list select { inline-size: auto; padding-block: var(--space-1); font-size: var(--sc-small); }',
    '.an-list .an-icon { inline-size: 2rem; block-size: 2rem; }',
    '.an-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.2em; block-size: 2.2em; border-radius: 50%; font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.an-pill { display: inline-block; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; white-space: nowrap; color: var(--color-muted-text); background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.an-pill[data-tone="wait"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); border-color: color-mix(in srgb, var(--color-warning) 35%, var(--color-background)); }',
    '.an-pill[data-tone="ok"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 10%, var(--color-background)); border-color: color-mix(in srgb, var(--color-success) 35%, var(--color-background)); }',
    '.an-switchrow { display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; padding: var(--space-3); text-align: start; font-size: var(--sc-small); }',
    '.an-switchrow + .an-switchrow { border-block-start: 1px solid var(--color-border); }',
    '.an-switchrow > span:first-child { display: grid; flex: 1; min-inline-size: 0; }',
    '.an-switchrow small { color: var(--color-muted-text); }',
    '.an-box { border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.an-code { position: relative; display: grid; gap: var(--space-2); padding: var(--space-3); color: var(--color-neutral-50); background: var(--color-neutral-900); border-radius: var(--radius-md); }',
    '.an-code pre { margin: 0; padding-block-end: var(--space-1); overflow-x: auto; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: var(--sc-small); line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; }',
    '.an-code .an-tag { color: var(--color-primary-300); } .an-code .an-attr { color: var(--color-secondary-200); } .an-code .an-str { color: var(--color-neutral-200); }',
    '.an-copy { justify-self: end; display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-neutral-950); background: var(--color-neutral-50); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; transition: background-color 0.15s; }',
    '.an-copy[data-done="true"] { color: var(--color-neutral-50); background: var(--color-success); }',
    '.an-copy[data-done="true"] .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; }',
    '.an-lead { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.an-lead code { padding-inline: var(--space-1); border-radius: var(--radius-sm); background: var(--color-surface); border: 1px solid var(--color-border); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }',
    '.an-status { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); font-size: var(--sc-small); }',
    '.an-status > span[data-tone="ok"] { color: var(--color-success); font-weight: 700; }',
    '.an-status > span[data-tone="wait"] { color: var(--color-muted-text); }',
    // Overlays (in the scene's layer): the narrow menu and the toasts.
    '.an-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.an-veil[data-enter="true"] { animation: an-fade 0.18s ease-out; }',
    '@keyframes an-fade { from { opacity: 0; } }',
    '@keyframes an-in-plus { from { opacity: 0; transform: translateX(24px); } }',
    '@keyframes an-in-minus { from { opacity: 0; transform: translateX(-24px); } }',
    '.an-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; align-content: start; gap: var(--space-3); inline-size: min(18rem, 86%); padding: var(--space-4); color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-lg); overflow-y: auto; }',
    '.an-veil[data-enter="true"] .an-drawer { animation: an-in-minus 0.22s ease-out; }',
    '.scene[dir="rtl"] .an-veil[data-enter="true"] .an-drawer { animation-name: an-in-plus; }',
    '.an-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.an-drawer nav { display: grid; gap: 2px; }',
    '.an-drawer nav > button { padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); font-weight: 700; }',
    '.an-drawer nav > button[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.an-drawer small { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.an-toasts { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.an-toast { pointer-events: auto; display: grid; gap: var(--space-2); max-inline-size: min(26rem, 100%); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.an-toast[data-enter="true"] { animation: an-up2 0.22s ease-out; }',
    '@keyframes an-up2 { from { opacity: 0; transform: translateY(8px); } }',
    '.an-toast-line { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); }',
    '.an-toast-line > span { overflow-wrap: anywhere; min-inline-size: 0; }',
    '.an-toast-line bdi { font-family: var(--font-numerals); font-weight: 700; }',
    '.an-toast-line b { margin-inline-start: auto; font-variant-numeric: tabular-nums; }',
    '.an-toast button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.an-toast .an-meter { background: color-mix(in srgb, var(--color-background) 25%, transparent); }',
    '.an-toast .an-bar-fill { background: var(--color-background); transition: inline-size 0.3s ease-out; }',
    '.an-toast .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; }',
    // Wide enough for two panels side by side.
    '@container (min-width: 52rem) { .an-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .an-grid3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } .an-grid > .an-wide { grid-column: 1 / -1; } .an-split { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); } }',
    '@container (max-width: 52rem) {',
    '  .an-kpi { padding-inline: var(--space-3); }',
    '  .an-kpi strong { font-size: var(--sc-h3); }',
    '  .an-spark { inline-size: 3.2rem; }',
    '}',
    // A narrow preview: the pages fold into a menu, the bars tighten, the numbers sit two by two.
    '@container (max-width: 44rem) {',
    '  .an-nav { display: none; }',
    '  .an-menu { display: inline-grid; }',
    '  .an-top { padding-inline: var(--space-3); gap: var(--space-2); }',
    '  .an-top .an-sitewrap, .an-bar .an-popwrap { position: static; }',
    '  .an-bar { padding-inline: var(--space-3); }',
    '  .an-main { padding: var(--space-3); gap: var(--space-3); }',
    '  .an-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    '  .an-kpi:last-child { grid-column: 1 / -1; }',
    '  .an-y, .an-plot { block-size: 11rem; }',
    '  .an-chart, .an-panel { padding: var(--space-3); }',
    '  .an-range-pop { grid-template-columns: minmax(0, 1fr); }',
    '  .an-cal { padding-inline-start: 0; border-inline-start: 0; padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); }',
    '  .an-x > span[data-minor="true"] { display: none; }',
    '  .an-cols-f { display: none; }',
    '  .an-fsteps-narrow { display: grid; }',
    '  .an-livecard { padding: var(--space-4); }',
    '}',
    '@container (max-width: 34rem) {',
    '  .an-top > .an-brand, .an-site-text small, .an-cmp-long { display: none; }',
    '  .an-live .hw-live > span:last-child { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '  .an-live .an-now-text { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '  .an-range-pop[data-cal="true"] .an-presets { display: flex; flex-wrap: wrap; }',
    '  .an-range-pop[data-cal="true"] .an-presets > .an-opt { inline-size: auto; }',
    '  .an-export > .an-export-text { display: none; }',
    '  .an-table th, .an-table td { padding-inline: var(--space-1); }',
    '}',
    '@container (min-width: 34rem) { .an-cmp-short { display: none; } }'
  ].join('\n');

  function start() {
    return {
      page: 'overview',
      site: 0,
      range: '30d',
      custom: null,
      interval: null,
      compare: false,
      metric: 0,
      filters: [],
      segment: 0,
      pop: null,
      fdim: 0,
      cal: null,
      drawer: false,
      ptab: 0,
      stab: 0,
      dtab: 0,
      more: {},
      funnel: 0,
      fstep: 1,
      cross: null,
      settingsTab: 0,
      names: [null, null, null],
      nameDraft: [null, null, null],
      nameError: false,
      zones: [0, 0, 1],
      switches: [
        [false, true, true],
        [true, true, false],
        [false, false, true]
      ],
      track: [false, false, false],
      copied: 0,
      verify: null,
      goals: [
        [0, 1, 2, 3],
        [0, 1, 2, 3],
        [0, 1, 2, 3]
      ],
      goalDraft: { name: '', kind: 0 },
      goalError: null,
      roles: [0, 1, 2],
      gone: [],
      invites: [],
      invite: { email: '', role: 2 },
      inviteError: false,
      now: [37, 128, 6],
      exporting: null,
      toast: null,
      toastN: 0,
      undo: null,
      focus: null,
      opener: null
    };
  }

  /* ---------- the made-up numbers (they agree with each other: a filter scales every panel the same way) ---------- */

  function offsetOf(y, m, d) {
    return Math.round((Date.UTC(y, m, d) - TODAY) / DAY);
  }
  function dateOf(d) {
    var t = new Date(TODAY + d * DAY);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), w: t.getUTCDay() };
  }
  // A steady pseudo-random number in [0, 1) for a key: the same key always gives the same number.
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    h = Math.imul(h, 1540483477);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  function clamp(x, lo, hi) {
    return Math.max(lo, Math.min(hi, x));
  }
  function sum(list) {
    return list.reduce(function (a, x) {
      return a + x;
    }, 0);
  }
  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }
  function within(spans, d) {
    return spans.some(function (s) {
      return d >= s[0] && d <= s[1];
    });
  }

  // The visitors of a whole day, before any filter.
  function dayRaw(si, d) {
    var s = SITES[si];
    var t = dateOf(d);
    var v = s.base * (1 + (0.25 * d) / 365) * s.week[t.w] * (0.9 + 0.2 * hash('v' + si + ':' + d));
    if (within(RAMADAN, d)) v *= s.ramadan;
    if (t.m === 10 && t.d >= 20 && t.d <= 29) v *= s.friday; // White Friday
    if (t.m === 8 && t.d >= 22 && t.d <= 24) v *= s.national; // National Day, 23 September
    return v;
  }
  // How a day's visits spread over its hours (they add up to 1).
  function hourShares(si, d) {
    var key = si + ':' + d;
    if (hourCache[key]) return hourCache[key];
    var w = HOURS.map(function (x, h) {
      return x * (0.8 + 0.4 * hash('h' + key + ':' + h));
    });
    var all = sum(w);
    hourCache[key] = w.map(function (x) {
      return x / all;
    });
    return hourCache[key];
  }
  function baseList(si, dim) {
    var s = SITES[si];
    if (dim === 'page' || dim === 'entry' || dim === 'exit') {
      var c = dim === 'page' ? 1 : dim === 'entry' ? 2 : 3;
      return s.pages.map(function (p, i) {
        return [p[0], p[c], i];
      });
    }
    var ids = { source: SOURCES, country: COUNTRIES, device: DEVICES, browser: BROWSERS, os: SYSTEMS }[dim];
    var w = { source: s.sources, country: s.countries, device: s.devices, browser: s.browsers, os: s.os }[dim];
    return ids.map(function (id, i) {
      return [id, w[i], i];
    });
  }
  function filterDim(dim) {
    return dim === 'entry' || dim === 'exit' ? 'page' : dim;
  }
  function allowed(seg, dim, id) {
    var only = (SEGMENTS[seg] || SEGMENTS[0]).only;
    return !only || !only[dim] || only[dim].indexOf(id) !== -1;
  }
  // The share of visitors an item of a dimension holds (within what the segment allows).
  function shareOf(si, seg, dim, id) {
    var list = baseList(si, dim).filter(function (x) {
      return allowed(seg, dim, x[0]);
    });
    var all = sum(
      list.map(function (x) {
        return x[1];
      })
    );
    var hit = list.filter(function (x) {
      return x[0] === id;
    })[0];
    return hit && all ? hit[1] / all : 0;
  }
  function filtersKey(filters, except) {
    return filters
      .filter(function (f) {
        return f.dim !== except;
      })
      .map(function (f) {
        return f.dim + '=' + f.id;
      })
      .sort()
      .join('&');
  }
  // What the filters and the segment do to the numbers: the share of the visitors left, and how they lean.
  function context(S) {
    var si = S.site;
    var seg = SEGMENTS[S.segment] || SEGMENTS[0];
    var f = seg.f != null ? seg.f : 1;
    if (seg.main)
      f = sum(
        baseList(si, seg.main)
          .filter(function (x) {
            return allowed(S.segment, seg.main, x[0]);
          })
          .map(function (x) {
            return x[1];
          })
      );
    S.filters.forEach(function (fl) {
      f *= shareOf(si, S.segment, fl.dim, fl.id);
    });
    var key = S.filters.length || S.segment ? si + '/' + S.segment + '/' + filtersKey(S.filters) : '';
    function lean(name, lo, span) {
      return key ? lo + span * hash(key + name) : 1;
    }
    return {
      si: si,
      key: key,
      factor: f,
      ppv: lean('ppv', 0.88, 0.24),
      bounce: (seg.bounce || 1) * lean('b', 0.9, 0.2),
      dur: (seg.dur || 1) * lean('t', 0.85, 0.3),
      cr: (seg.cr || 1) * lean('cr', 0.6, 0.8)
    };
  }
  // One day under the filters. part: how much of the day has passed (the last day of a period that ends today).
  function dayRec(si, d, C, cut) {
    var s = SITES[si];
    var v = dayRaw(si, d) * C.factor * (C.key ? 0.85 + 0.3 * hash(C.key + '|' + d) : 1);
    var part = 1;
    if (d === cut) part = sum(hourShares(si, d).slice(0, NOW_HOUR + 1));
    var k = si + ':' + d + C.key;
    return {
      d: d,
      v: v,
      part: part,
      pv: v * s.ppv * C.ppv * (0.93 + 0.14 * hash('p' + k)),
      b: clamp(s.bounce * C.bounce * (0.92 + 0.16 * hash('b' + k)), 0.05, 0.95),
      t: s.dur * C.dur * (0.88 + 0.24 * hash('t' + k)),
      c: v * s.cr * C.cr * (0.75 + 0.5 * hash('c' + k))
    };
  }
  function daysOf(si, from, to, C, cut) {
    var out = [];
    for (var d = from; d <= to; d++) out.push(dayRec(si, d, C, cut));
    return out;
  }
  function totals(recs) {
    var t = { v: 0, pv: 0, c: 0, bw: 0, tw: 0 };
    recs.forEach(function (r) {
      var v = r.v * r.part;
      t.v += v;
      t.pv += r.pv * r.part;
      t.c += r.c * r.part;
      t.bw += r.b * v;
      t.tw += r.t * v;
    });
    return { v: t.v, pv: t.pv, c: t.c, b: t.v ? t.bw / t.v : 0, t: t.v ? t.tw / t.v : 0 };
  }
  // The points of the chart: hours, days, weeks (from the period's first day) or calendar months.
  function bucketize(si, recs, interval, cut) {
    if (interval === 'hour') {
      var out = [];
      recs.forEach(function (r) {
        var sh = hourShares(si, r.d);
        var last = r.d === cut ? NOW_HOUR : 23;
        for (var h = 0; h <= last; h++) {
          var n = hash('hb' + si + ':' + r.d + ':' + h);
          out.push({
            d: r.d,
            h: h,
            v: r.v * sh[h],
            pv: r.pv * sh[h],
            c: r.c * sh[h],
            b: clamp(r.b * (0.85 + 0.3 * n), 0.05, 0.95),
            t: r.t * (0.8 + 0.4 * n)
          });
        }
      });
      return out;
    }
    if (interval === 'day')
      return recs.map(function (r) {
        return { d: r.d, h: null, v: r.v * r.part, pv: r.pv * r.part, c: r.c * r.part, b: r.b, t: r.t };
      });
    var groups = [];
    recs.forEach(function (r, i) {
      var t = dateOf(r.d);
      var gk = interval === 'week' ? Math.floor(i / 7) : t.y * 12 + t.m;
      var g = groups.length && groups[groups.length - 1].k === gk ? groups[groups.length - 1] : null;
      if (!g) {
        g = { k: gk, d: r.d, v: 0, pv: 0, c: 0, bw: 0, tw: 0 };
        groups.push(g);
      }
      var v = r.v * r.part;
      g.v += v;
      g.pv += r.pv * r.part;
      g.c += r.c * r.part;
      g.bw += r.b * v;
      g.tw += r.t * v;
    });
    return groups.map(function (g) {
      return { d: g.d, h: null, v: g.v, pv: g.pv, c: g.c, b: g.v ? g.bw / g.v : 0, t: g.v ? g.tw / g.v : 0 };
    });
  }
  function val(o, m) {
    return o[METRICS[m]];
  }
  // How a dimension's visitors spread under the filters (sorted, largest first).
  function dist(S, dim) {
    var fd = filterDim(dim);
    var si = S.site;
    var list = baseList(si, dim).filter(function (x) {
      return allowed(S.segment, fd, x[0]);
    });
    var fl = S.filters.filter(function (f) {
      return f.dim === fd;
    })[0];
    if (fl)
      return list
        .filter(function (x) {
          return x[0] === fl.id && x[1] > 0;
        })
        .map(function (x) {
          return { id: x[0], i: x[2], share: 1 };
        });
    var key = S.filters.length || S.segment ? si + '/' + S.segment + '/' + filtersKey(S.filters, fd) : '';
    var w = list.map(function (x) {
      return x[1] * (key ? 0.6 + 0.8 * hash(key + '#' + dim + ':' + x[0]) : 1);
    });
    var all = sum(w) || 1;
    return list
      .map(function (x, j) {
        return { id: x[0], i: x[2], share: w[j] / all };
      })
      .filter(function (x) {
        return x.share > 0;
      })
      .sort(function (a, b) {
        return b.share - a.share;
      });
  }
  function rangeOf(S) {
    var r;
    if (S.range === 'today') r = { from: 0, to: 0 };
    else if (S.range === '7d') r = { from: -7, to: -1 };
    else if (S.range === '12m') r = { from: offsetOf(2025, 11, 1), to: -1 };
    else if (S.range === 'custom' && S.custom) r = { from: S.custom.from, to: S.custom.to };
    else r = { from: -30, to: -1 };
    r.L = r.to - r.from + 1;
    return r;
  }
  function intervalsFor(L) {
    return L === 1 ? ['hour'] : L <= 7 ? ['hour', 'day'] : L <= 92 ? ['day', 'week'] : ['week', 'month'];
  }
  function defaultInterval(L) {
    return L === 1 ? 'hour' : L <= 92 ? 'day' : 'month';
  }
  // A funnel's steps under the filters: each step keeps a share of the one before.
  function funnelCounts(si, fi, visitors, key) {
    var fr = SITES[si].funnels[fi];
    var out = [];
    fr.forEach(function (x, i) {
      var lean = key ? 0.88 + 0.24 * hash(key + 'f' + fi + ':' + i) : 1;
      if (i === 0) out.push(visitors * (x < 1 ? Math.min(1, x * lean) : 1));
      else out.push(out[i - 1] * Math.min(1, (x / fr[i - 1]) * lean));
    });
    return out.map(Math.round);
  }
  // The dots of the map: a grid laid over the rough world above, made once.
  function landDots() {
    if (landPath) return landPath;
    function points(text) {
      return text.split(', ').map(function (q) {
        return q.split(' ').map(Number);
      });
    }
    function box(p) {
      var xs = p.map(function (q) {
        return q[0];
      });
      var ys = p.map(function (q) {
        return q[1];
      });
      return [Math.min.apply(null, xs), Math.max.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, ys)];
    }
    function inside(p, b, x, y) {
      if (x < b[0] || x > b[1] || y < b[2] || y > b[3]) return false;
      var c = false;
      for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
        var xi = p[i][0];
        var yi = p[i][1];
        var xj = p[j][0];
        var yj = p[j][1];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    }
    var land = LAND.map(points);
    var water = WATER.map(points);
    var lb = land.map(box);
    var wb = water.map(box);
    var parts = [];
    for (var lat = 76; lat >= -52; lat -= 3) {
      for (var lon = -167; lon <= 179; lon += 3) {
        var on = land.some(function (p, i) {
          return inside(p, lb[i], lon, lat);
        });
        if (
          on &&
          !water.some(function (p, i) {
            return inside(p, wb[i], lon, lat);
          })
        )
          parts.push('M' + (lon + 170) + ' ' + (80 - lat) + 'h0');
      }
    }
    landPath = parts.join('');
    return landPath;
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var U = T.ui;
    var rtl = ctx.lang === 'ar';
    var keyed = {};

    /* ---------- what changed since the last drawing (motion only plays for a change) ---------- */

    function fresh(name, value) {
      if (!ctx.live) return false;
      var was = SEEN[name];
      SEEN[name] = value;
      return was !== value;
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
      var n = b('an-icon' + (cls ? ' ' + cls : ''), k, null, on, attrs);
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
    function sv(tag, attrs, cls) {
      var n = document.createElementNS(NS, tag);
      if (cls) n.setAttribute('class', cls);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function bdi(text, cls) {
      return el('bdi', cls || null, text);
    }
    function down() {
      var s = el('span', 'an-down');
      s.setAttribute('aria-hidden', 'true');
      s.appendChild(ctx.icon('chevron'));
      return s;
    }
    function hide(n) {
      n.setAttribute('aria-hidden', 'true');
      return n;
    }
    function vh(text) {
      return el('span', 'an-vh', text);
    }
    function tabs(cls, items, current, kp, pick, label) {
      var t = el('div', cls);
      t.setAttribute('role', 'tablist');
      if (label) t.setAttribute('aria-label', label);
      items.forEach(function (it, i) {
        t.appendChild(
          b(
            null,
            kp + i,
            it,
            function () {
              pick(i);
            },
            { role: 'tab', 'aria-selected': String(i === current) }
          )
        );
      });
      return t;
    }
    function switchKey(k, on, label, hint, click) {
      var n = b('an-switchrow', k, null, click, { role: 'switch', 'aria-checked': String(on) });
      var tx = el('span');
      tx.appendChild(el('strong', null, label));
      if (hint) tx.appendChild(el('small', null, hint));
      n.appendChild(tx);
      n.appendChild(hide(el('span', 'an-track')));
      return n;
    }
    function field(label, control, error, hint) {
      var f = el('div', 'an-field');
      var id = 'an-f-' + control.getAttribute('data-k');
      var l = el('label', null, label);
      l.setAttribute('for', id);
      control.id = id;
      f.appendChild(l);
      f.appendChild(control);
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'an-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      } else if (hint) f.appendChild(el('span', 'an-hint2', hint));
      return f;
    }
    function input(k, value, onInput, type, ltr) {
      var n = el('input', 'an-input');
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
      var s = el('select', 'an-input');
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
    function panel(title, extra, enter) {
      var p = el('section', 'an-panel');
      if (enter) p.setAttribute('data-enter', 'true');
      var h = el('div', 'an-panel-head');
      h.appendChild(el('h3', null, title));
      if (extra) h.appendChild(extra);
      p.appendChild(h);
      return p;
    }

    /* ---------- numbers and dates in the preview language ---------- */

    function int(n) {
      return ctx.num(Math.round(n));
    }
    // A headline number: compact from 100,000 on, else as the chart style writes numbers (ctx.compact).
    function big(n) {
      return n >= 100000
        ? ctx.compact(n, { notation: 'compact', maximumFractionDigits: 1 })
        : ctx.compact(Math.round(n), { maximumFractionDigits: 1 });
    }
    function pct(x, digits) {
      return ctx.num(x, { style: 'percent', maximumFractionDigits: digits == null ? 0 : digits });
    }
    function dur(sec) {
      sec = Math.round(sec);
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return m ? fill(T.duration[0], { m: ctx.num(m), s: ctx.num(s) }) : fill(T.duration[1], { s: ctx.num(s) });
    }
    function metricText(m, v, short) {
      if (m === 2) return pct(v);
      if (m === 3) return dur(v);
      return short ? big(v) : int(v);
    }
    function axisText(m, v) {
      if (m === 2) return pct(v);
      if (m === 3) {
        var s = Math.round(v);
        return ctx.num(Math.floor(s / 60)) + ':' + ctx.num(s % 60, { minimumIntegerDigits: 2 });
      }
      // Every tick the same way, as the chart style writes numbers: all short or all in full.
      return ctx.compact(Math.round(v), { maximumFractionDigits: 1 });
    }
    function year(y) {
      return ctx.num(y, { useGrouping: false });
    }
    function dayLabel(d, withYear, short) {
      var t = dateOf(d);
      return fill(withYear ? T.dates.dayYear : T.dates.day, {
        d: ctx.num(t.d),
        m: (short ? T.monthsShort : T.months)[t.m],
        y: year(t.y)
      });
    }
    function hourLabel(h) {
      var h12 = h % 12 === 0 ? 12 : h % 12;
      return fill(U.hours[h < 12 ? 0 : 1], { h: ctx.num(h12) });
    }
    function rangeText(a, z) {
      var cross = dateOf(a).y !== dateOf(z).y || dateOf(a).y !== 2026;
      if (a === z) return a === 0 ? T.ranges[0] : a === -1 ? U.yesterday : dayLabel(a, cross);
      return fill(T.dates.range, { a: dayLabel(a, cross), b: dayLabel(z, cross) });
    }
    function bucketTitle(bk, iv) {
      var t = dateOf(bk.d);
      var map = { w: T.days[t.w], d: ctx.num(t.d), m: T.months[t.m], y: year(t.y) };
      if (iv === 'hour') {
        map.h = hourLabel(bk.h);
        return fill(T.dates.hour, map);
      }
      if (iv === 'day') return fill(T.dates.full, map);
      if (iv === 'week') return fill(T.dates.week, map);
      return fill(T.dates.month, map);
    }
    function nowPhrase(node, n) {
      var r = n % 100;
      var form = n === 1 ? 0 : n === 2 ? 1 : r >= 3 && r <= 10 ? 2 : r >= 11 && r <= 99 ? 3 : 4;
      var parts = T.now[form].split('{n}');
      node.textContent = '';
      if (parts[0]) node.appendChild(el('span', 'an-now-text', parts[0]));
      node.appendChild(el('strong', null, ctx.num(n)));
      if (parts[1]) node.appendChild(el('span', 'an-now-text', parts[1]));
    }
    function siteName(i) {
      return S.names[i] == null ? T.sites[i][0] : S.names[i];
    }
    function dimName(dim, id) {
      if (dim === 'page') return id;
      if (dim === 'source') return T.sources[id][0];
      if (dim === 'country') return T.countries[id];
      if (dim === 'device') return T.devices[id];
      if (dim === 'browser') return T.browsers[id];
      if (dim === 'channel') return T.channels[id];
      return T.os[id];
    }

    /* ---------- state changes ---------- */

    function toast(key, extra) {
      var id = S.toastN + 1;
      var t = { k: key, id: id };
      if (extra)
        Object.keys(extra).forEach(function (x) {
          t[x] = extra[x];
        });
      ctx.set({ toast: t, toastN: id });
      ctx.later(4500, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    function go(page, extra) {
      var patch = { page: page, pop: null, cal: null, drawer: false };
      if (extra)
        Object.keys(extra).forEach(function (x) {
          patch[x] = extra[x];
        });
      ctx.set(patch);
      ctx.reveal(0);
    }
    function openPop(name) {
      ctx.set({ pop: S.pop === name ? null : name, cal: null });
    }
    function setFilter(dim, id) {
      var others = S.filters.filter(function (f) {
        return f.dim !== dim;
      });
      var same = S.filters.some(function (f) {
        return f.dim === dim && f.id === id;
      });
      ctx.set({ filters: same ? others : others.concat([{ dim: dim, id: id }]), pop: null, more: {} });
    }
    function removeFilter(dim) {
      ctx.set({
        filters: S.filters.filter(function (f) {
          return f.dim !== dim;
        }),
        focus: 'add-filter'
      });
    }
    function closeTop() {
      if (S.drawer) {
        ctx.set({ drawer: false, focus: S.opener || 'menu' });
        return true;
      }
      if (S.pop) {
        ctx.set({ pop: null, cal: null, focus: 'pop-' + S.pop });
        return true;
      }
      return false;
    }
    function onKey(e) {
      if (e.key === 'Escape' && !e.defaultPrevented && closeTop()) e.preventDefault();
    }
    // Tab stays inside the open menu (the narrow preview's drawer).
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
    ctx.layer.addEventListener('keydown', onKey);

    /* ---------- the numbers for what is on screen ---------- */

    var site = SITES[S.site];
    var R = rangeOf(S);
    var ivs = intervalsFor(R.L);
    var iv = S.interval && ivs.indexOf(S.interval) !== -1 ? S.interval : defaultInterval(R.L);
    var C = context(S);
    var cut = R.to === 0 ? 0 : null;
    var pcut = cut === null ? null : -R.L;
    var recs = daysOf(S.site, R.from, R.to, C, cut);
    var precs = daysOf(S.site, R.from - R.L, R.to - R.L, C, pcut);
    var tot = totals(recs);
    var ptot = totals(precs);
    var series = bucketize(S.site, recs, iv, cut);
    var pseries = bucketize(S.site, precs, iv, pcut);
    var empty = !(tot.v >= 0.5);
    var sig = [
      S.site,
      S.range,
      S.custom ? S.custom.from + ':' + S.custom.to : '',
      iv,
      S.metric,
      S.compare,
      C.key,
      S.page
    ].join('|');
    var changed = fresh('sig', sig);
    var pageEnter = fresh('page', S.page + '|' + S.site);

    /* ---------- the frame: the top bar ---------- */

    var rootNode = el('div', 'an');
    rootNode.addEventListener('keydown', onKey);
    rootNode.addEventListener('click', function (e) {
      if (S.pop && !e.target.closest('[data-pop]')) ctx.set({ pop: null, cal: null });
    });
    var popEnter = fresh('pop', S.pop);

    function mark() {
      var m = hide(el('span', 'an-mark'));
      m.appendChild(el('span'));
      m.appendChild(el('span'));
      m.appendChild(el('span'));
      return m;
    }
    function favicon(i) {
      var f = hide(el('span', 'an-fav', T.sites[i][1]));
      f.setAttribute('data-tone', String(i));
      return f;
    }

    var top = el('header', 'an-top');
    var brand = el('div', 'an-brand');
    brand.appendChild(mark());
    brand.appendChild(el('span', null, ctx.brand));
    top.appendChild(brand);

    var siteWrap = el('div', 'an-sitewrap');
    siteWrap.setAttribute('data-pop', 'site');
    var siteKey = b(
      'an-site',
      'pop-site',
      null,
      function () {
        openPop('site');
      },
      { 'aria-expanded': String(S.pop === 'site'), 'aria-haspopup': 'menu' }
    );
    siteKey.appendChild(favicon(S.site));
    var st = el('span', 'an-site-text');
    st.appendChild(el('strong', null, siteName(S.site)));
    var stDomain = el('small');
    stDomain.appendChild(bdi(site.domain));
    st.appendChild(stDomain);
    siteKey.appendChild(st);
    siteKey.appendChild(down());
    siteWrap.appendChild(siteKey);
    if (S.pop === 'site') {
      var sp = el('div', 'an-pop');
      if (popEnter) sp.setAttribute('data-enter', 'true');
      sp.setAttribute('role', 'menu');
      sp.setAttribute('aria-label', U.sites);
      sp.appendChild(el('div', 'an-pop-title', U.sites));
      SITES.forEach(function (x, i) {
        var it = b(
          'an-opt',
          'site-' + i,
          null,
          function () {
            ctx.set({ site: i, pop: null, more: {}, funnel: 0, fstep: 1, focus: 'pop-site' });
          },
          { role: 'menuitemradio', 'aria-checked': String(S.site === i) }
        );
        it.appendChild(favicon(i));
        var tx = el('span');
        tx.appendChild(el('span', null, siteName(i)));
        var dm = el('small');
        dm.appendChild(bdi(x.domain));
        tx.appendChild(dm);
        it.appendChild(tx);
        var live = el('small', null, ctx.num(S.now[i]));
        live.setAttribute('data-live-site', String(i));
        it.appendChild(live);
        sp.appendChild(it);
      });
      sp.appendChild(el('hr'));
      var ss = b(
        'an-opt',
        'site-settings',
        null,
        function () {
          go('settings', { settingsTab: 0 });
        },
        { role: 'menuitem' }
      );
      ss.appendChild(ctx.icon('settings'));
      ss.appendChild(el('span', null, U.siteSettings));
      sp.appendChild(ss);
      siteWrap.appendChild(sp);
    }
    top.appendChild(siteWrap);

    var nav = el('nav', 'an-nav');
    nav.setAttribute('aria-label', U.nav);
    PAGES.forEach(function (p, i) {
      var nb = b(null, 'nav-' + p, T.pages[i], function () {
        go(p);
      });
      if (S.page === p) nb.setAttribute('aria-current', 'page');
      nav.appendChild(nb);
    });
    top.appendChild(nav);

    var liveCount = function () {
      return Math.round(S.now[S.site] * C.factor);
    };
    var livePhrases = [];
    var liveKey = b('an-live', 'live', null, function () {
      go('realtime');
    });
    liveKey.setAttribute('data-mark', ctx.chart.style.live);
    liveKey.appendChild(ctx.liveMark());
    var lp = el('span');
    nowPhrase(lp, liveCount());
    livePhrases.push(lp);
    liveKey.appendChild(lp);
    top.appendChild(liveKey);
    top.appendChild(
      ib(
        'an-menu',
        'menu',
        'menu',
        U.menu,
        function () {
          ctx.set({ drawer: true, pop: null, cal: null, opener: 'menu', focus: 'drawer-' + S.page });
        },
        { 'aria-expanded': String(S.drawer), 'aria-haspopup': 'dialog' }
      )
    );
    rootNode.appendChild(top);

    /* ---------- the bar: period, comparison, segment, filters, export ---------- */

    function rangeLabel() {
      var i = RANGES.indexOf(S.range);
      if (S.range === 'custom' && S.custom) return rangeText(S.custom.from, S.custom.to);
      return T.ranges[i === -1 ? 2 : i];
    }
    function rangeSlug() {
      if (S.range !== 'custom' || !S.custom) return S.range;
      var a = dateOf(S.custom.from);
      var z = dateOf(S.custom.to);
      var p = function (t) {
        return t.y + '-' + (t.m < 9 ? '0' : '') + (t.m + 1) + '-' + (t.d < 10 ? '0' : '') + t.d;
      };
      return p(a) + '_' + p(z);
    }
    function dayKey(t) {
      return 'day-' + t.y + '-' + (t.m + 1) + '-' + t.d;
    }
    function calendar() {
      var c = S.cal;
      var box = el('div', 'an-cal');
      if (fresh('cal', c.y * 12 + c.m)) box.setAttribute('data-enter', 'true');
      var head = el('div', 'an-cal-head');
      var first = c.y * 12 + c.m <= 2025 * 12;
      var last = c.y * 12 + c.m >= 2026 * 12 + 10;
      var prev = ib('an-back', 'cal-prev', 'chevron', U.prevMonth, function () {
        var m = c.m - 1;
        ctx.set({ cal: { y: m < 0 ? c.y - 1 : c.y, m: (m + 12) % 12, a: c.a, b: c.b } });
      });
      prev.className = 'an-back an-plain';
      prev.disabled = first;
      var next = ib('an-plain', 'cal-next', 'chevron', U.nextMonth, function () {
        var m = c.m + 1;
        ctx.set({ cal: { y: m > 11 ? c.y + 1 : c.y, m: m % 12, a: c.a, b: c.b } });
      });
      next.className = 'an-plain';
      next.disabled = last;
      head.appendChild(prev);
      var title = el('strong', null, fill(T.dates.month, { m: T.months[c.m], y: year(c.y) }));
      title.setAttribute('aria-live', 'polite');
      head.appendChild(title);
      head.appendChild(next);
      box.appendChild(head);
      var a = c.a;
      var z = c.b == null ? c.a : c.b;
      var lo = a == null ? null : Math.min(a, z);
      var hi = a == null ? null : Math.max(a, z);
      box.appendChild(
        el(
          'p',
          'an-cal-note',
          a == null ? U.pickStart : c.b == null ? rangeText(a, a) + ' · ' + U.pickEnd : rangeText(lo, hi)
        )
      );
      var grid = el('div', 'an-cal-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', fill(T.dates.month, { m: T.months[c.m], y: year(c.y) }));
      T.daysShort.forEach(function (d) {
        grid.appendChild(hide(el('span', null, d)));
      });
      var firstDay = offsetOf(c.y, c.m, 1);
      var lead = dateOf(firstDay).w;
      for (var i = 0; i < lead; i++) grid.appendChild(hide(el('span')));
      var n = new Date(Date.UTC(c.y, c.m + 1, 0)).getUTCDate();
      for (var dd = 1; dd <= n; dd++) {
        (function (d) {
          var off = firstDay + d - 1;
          var t = dateOf(off);
          var key = b(
            null,
            dayKey(t),
            ctx.num(d),
            function () {
              if (c.a == null || c.b != null) ctx.set({ cal: { y: c.y, m: c.m, a: off, b: null } });
              else ctx.set({ cal: { y: c.y, m: c.m, a: c.a, b: off } });
            },
            {
              'aria-label': fill(T.dates.full, { w: T.days[t.w], d: ctx.num(t.d), m: T.months[t.m] }) + ' ' + year(t.y),
              'aria-pressed': String(off === lo || off === hi)
            }
          );
          if (lo != null && off > lo && off < hi) key.setAttribute('data-in', 'true');
          if (off === 0) key.setAttribute('data-today', 'true');
          if (off > 0 || off < FIRST_DAY) key.disabled = true;
          key.addEventListener('keydown', function (e) {
            var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
            if (!step) return;
            e.preventDefault();
            var to = dateOf(off + step);
            var other = key.getRootNode().querySelector('[data-k="' + dayKey(to) + '"]');
            if (other && !other.disabled) other.focus();
          });
          grid.appendChild(key);
        })(dd);
      }
      box.appendChild(grid);
      var foot = el('div', 'an-cal-foot');
      foot.appendChild(
        b('an-alt', 'cal-cancel', U.cancel, function () {
          ctx.set({ cal: null, focus: 'range-4' });
        })
      );
      var ok = b('an-alt', 'cal-apply', U.apply, function () {
        if (c.a == null) return;
        ctx.set({
          range: 'custom',
          custom: { from: lo, to: hi },
          interval: null,
          cal: null,
          pop: null,
          cross: null,
          focus: 'pop-range'
        });
      });
      ok.setAttribute('data-tone', 'primary');
      ok.disabled = c.a == null;
      foot.appendChild(ok);
      box.appendChild(foot);
      return box;
    }

    function bar() {
      var tb = el('div', 'an-bar');
      var dated = S.page === 'overview' || S.page === 'funnels';
      if (dated) {
        var rw = el('div', 'an-popwrap');
        rw.setAttribute('data-pop', 'range');
        var rk = b(
          'an-pick',
          'pop-range',
          null,
          function () {
            openPop('range');
          },
          { 'aria-expanded': String(S.pop === 'range'), 'aria-haspopup': 'dialog' }
        );
        rk.appendChild(ctx.icon('clock'));
        rk.appendChild(el('span', null, rangeLabel()));
        rk.appendChild(down());
        rw.appendChild(rk);
        if (S.pop === 'range') {
          var rp = el('div', 'an-pop an-range-pop');
          if (popEnter) rp.setAttribute('data-enter', 'true');
          rp.setAttribute('role', 'dialog');
          rp.setAttribute('aria-label', U.range);
          rp.setAttribute('data-cal', String(!!S.cal));
          var pre = el('div', 'an-presets');
          RANGES.forEach(function (k, i) {
            var on = S.cal ? k === 'custom' : S.range === k;
            var it = b(
              'an-opt',
              'range-' + i,
              null,
              function () {
                if (k === 'custom') {
                  var at = dateOf(R.to);
                  ctx.set({ cal: { y: at.y, m: at.m, a: R.from, b: R.to }, focus: dayKey(dateOf(R.to)) });
                } else ctx.set({ range: k, interval: null, pop: null, cal: null, cross: null, focus: 'pop-range' });
              },
              { 'aria-pressed': String(on) }
            );
            var tx = el('span');
            tx.appendChild(el('span', null, T.ranges[i]));
            it.appendChild(tx);
            if (on) {
              var tick = hide(el('span', 'an-tick'));
              tick.appendChild(ctx.icon('check'));
              it.appendChild(tick);
            }
            pre.appendChild(it);
          });
          rp.appendChild(pre);
          if (S.cal) rp.appendChild(calendar());
          rw.appendChild(rp);
        }
        tb.appendChild(rw);
        var cmp = b(
          'an-cmp',
          'compare',
          null,
          function () {
            ctx.set({ compare: !S.compare });
          },
          { role: 'switch', 'aria-checked': String(S.compare) }
        );
        cmp.appendChild(hide(el('span', 'an-track')));
        cmp.appendChild(el('span', 'an-cmp-long', U.compare));
        cmp.appendChild(el('span', 'an-cmp-short', U.compare.split(' ')[0]));
        tb.appendChild(cmp);
      }

      var sw = el('div', 'an-popwrap');
      sw.setAttribute('data-pop', 'segment');
      var sk = b(
        'an-pick',
        'pop-segment',
        null,
        function () {
          openPop('segment');
        },
        { 'aria-expanded': String(S.pop === 'segment'), 'aria-haspopup': 'menu' }
      );
      sk.appendChild(ctx.icon('user'));
      sk.appendChild(el('span', null, S.segment ? T.segments[S.segment][0] : U.segment));
      sk.appendChild(down());
      sw.appendChild(sk);
      if (S.pop === 'segment') {
        var gp = el('div', 'an-pop');
        if (popEnter) gp.setAttribute('data-enter', 'true');
        gp.setAttribute('role', 'menu');
        gp.setAttribute('aria-label', U.segment);
        T.segments.forEach(function (g, i) {
          var it = b(
            'an-opt',
            'seg-' + i,
            null,
            function () {
              ctx.set({ segment: i, pop: null, more: {}, focus: 'pop-segment' });
            },
            { role: 'menuitemradio', 'aria-checked': String(S.segment === i) }
          );
          var tx = el('span');
          tx.appendChild(el('span', null, g[0]));
          tx.appendChild(el('small', null, g[1]));
          it.appendChild(tx);
          if (S.segment === i) {
            var tick = hide(el('span', 'an-tick'));
            tick.appendChild(ctx.icon('check'));
            it.appendChild(tick);
          }
          gp.appendChild(it);
        });
        sw.appendChild(gp);
      }
      tb.appendChild(sw);

      var fw = el('div', 'an-popwrap');
      fw.setAttribute('data-pop', 'filter');
      var fk = b(
        'an-pick',
        'add-filter',
        null,
        function () {
          openPop('filter');
        },
        { 'aria-expanded': String(S.pop === 'filter'), 'aria-haspopup': 'dialog' }
      );
      fk.appendChild(ctx.icon('plus'));
      fk.appendChild(el('span', null, U.filter));
      fw.appendChild(fk);
      if (S.pop === 'filter') {
        var fp = el('div', 'an-pop');
        if (popEnter) fp.setAttribute('data-enter', 'true');
        fp.setAttribute('role', 'dialog');
        fp.setAttribute('aria-label', U.filterTitle);
        fp.appendChild(el('div', 'an-pop-title', U.filterTitle));
        fp.appendChild(
          tabs(
            'an-ftabs',
            FILTER_DIMS.map(function (d) {
              return T.dims[d];
            }),
            S.fdim,
            'fdim-',
            function (i) {
              ctx.set({ fdim: i });
            }
          )
        );
        var fd = FILTER_DIMS[S.fdim];
        var list = el('div', 'an-pop-list');
        list.setAttribute('data-scroll', 'filter-list');
        var opts = dist(
          {
            site: S.site,
            segment: S.segment,
            filters: S.filters.filter(function (f) {
              return f.dim !== fd;
            })
          },
          fd
        );
        if (!opts.length) list.appendChild(el('p', 'an-nodata', U.noData));
        opts.forEach(function (o) {
          var on = S.filters.some(function (f) {
            return f.dim === fd && f.id === o.id;
          });
          var it = b(
            'an-opt',
            'fval-' + fd + '-' + o.i,
            null,
            function () {
              setFilter(fd, o.id);
              ctx.set({ focus: 'add-filter' });
            },
            { 'aria-pressed': String(on) }
          );
          var tx = el('span');
          tx.appendChild(fd === 'page' ? bdi(o.id, 'an-path') : el('span', null, dimName(fd, o.id)));
          it.appendChild(tx);
          it.appendChild(el('b', null, pct(o.share)));
          list.appendChild(it);
        });
        fp.appendChild(list);
        fw.appendChild(fp);
      }
      tb.appendChild(fw);

      var chips = el('div', 'an-chips');
      var chipEnter = fresh('chips', C.key);
      S.filters.forEach(function (f) {
        var chip = el('span', 'an-chip');
        if (chipEnter) chip.setAttribute('data-enter', 'true');
        var tx = el('span');
        tx.appendChild(el('span', null, T.dims[f.dim] + ': '));
        tx.appendChild(f.dim === 'page' ? bdi(f.id, 'an-path') : el('b', null, dimName(f.dim, f.id)));
        chip.appendChild(tx);
        chip.appendChild(
          ib(
            'an-plain',
            'chip-x-' + f.dim,
            'close',
            fill(U.removeFilter, { name: T.dims[f.dim] + ' ' + dimName(f.dim, f.id) }),
            function () {
              removeFilter(f.dim);
            }
          )
        );
        chip.lastChild.className = 'an-plain';
        chips.appendChild(chip);
      });
      if (S.segment) {
        var sc = el('span', 'an-chip');
        if (chipEnter) sc.setAttribute('data-enter', 'true');
        var stx = el('span');
        stx.appendChild(el('span', null, U.segment + ': '));
        stx.appendChild(el('b', null, T.segments[S.segment][0]));
        sc.appendChild(stx);
        var sx = ib(
          '',
          'chip-x-segment',
          'close',
          fill(U.removeFilter, { name: T.segments[S.segment][0] }),
          function () {
            ctx.set({ segment: 0, focus: 'pop-segment' });
          }
        );
        sx.className = 'an-plain';
        sc.appendChild(sx);
        chips.appendChild(sc);
      }
      if (S.filters.length + (S.segment ? 1 : 0) > 1)
        chips.appendChild(
          b('an-link', 'clear-filters', U.clearAll, function () {
            ctx.set({ filters: [], segment: 0, focus: 'add-filter' });
          })
        );
      tb.appendChild(chips);

      if (dated) {
        var ex = primary('', 'export', startExport);
        ex.textContent = '';
        ex.classList.add('an-export');
        ex.appendChild(ctx.icon('arrow'));
        ex.appendChild(el('span', 'an-export-text', S.exporting ? U.exporting : U.export));
        ex.setAttribute('aria-label', S.exporting ? U.exporting : U.export);
        if (S.exporting) ex.disabled = true;
        tb.appendChild(ex);
      }
      return tb;
    }

    function startExport() {
      if (S.exporting) return;
      var file = site.domain + '-' + rangeSlug() + '.csv';
      var id = S.toastN + 1;
      ctx.set({ exporting: { p: 0.08, file: file }, toast: null });
      [
        [300, 0.38],
        [650, 0.71],
        [1000, 1]
      ].forEach(function (step) {
        ctx.later(step[0], function (s) {
          if (s.exporting) s.exporting = { p: step[1], file: s.exporting.file };
        });
      });
      ctx.later(1250, function (s) {
        s.exporting = null;
        s.toastN = id;
        s.toast = { k: 'exported', id: id, file: file };
      });
      ctx.later(1250 + 4500, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }

    if (S.page !== 'settings') rootNode.appendChild(bar());
    var main = el('main', 'an-main');
    rootNode.appendChild(main);

    function heading(title, lead, extra) {
      var h = el('div', 'an-head');
      var tx = el('div');
      tx.appendChild(el('h2', null, title));
      if (lead) tx.appendChild(typeof lead === 'string' ? el('p', null, lead) : lead);
      h.appendChild(tx);
      if (extra) h.appendChild(extra);
      return h;
    }

    /* ---------- rows with bars (pages, sources, countries, devices) ---------- */

    function rowsOf(list, opts) {
      var ul = el('ul', 'an-rows');
      if (!list.length) {
        var none = el('li');
        none.appendChild(el('p', 'an-nodata', U.noData));
        ul.appendChild(none);
        return ul;
      }
      var max = list[0].share || 1;
      var limit = opts.limit && !S.more[opts.more] ? opts.limit : list.length;
      var total = opts.total;
      list.slice(0, limit).forEach(function (o) {
        var li = el('li');
        var on =
          opts.dim &&
          S.filters.some(function (f) {
            return f.dim === opts.dim && f.id === o.id;
          });
        var row = opts.dim
          ? b(
              'an-row',
              opts.k + (opts.path ? o.i : o.id),
              null,
              function () {
                setFilter(opts.dim, o.id);
              },
              { 'aria-pressed': String(!!on) }
            )
          : el('div', 'an-row');
        var bar = hide(el('span', 'an-fill'));
        bar.style.inlineSize = Math.max(1.5, (o.share / max) * 100).toFixed(1) + '%';
        if (changed) bar.setAttribute('data-grow', 'true');
        row.appendChild(bar);
        if (opts.badge) row.appendChild(opts.badge(o));
        var name = opts.path ? bdi(o.id, 'an-name an-path') : el('span', 'an-name', dimName(opts.dim || opts.of, o.id));
        row.appendChild(name);
        row.appendChild(el('b', null, int(total * o.share)));
        row.appendChild(el('small', null, pct(o.share)));
        li.appendChild(row);
        ul.appendChild(li);
      });
      return ul;
    }
    function moreKey(list, limit, name) {
      if (list.length <= limit) return null;
      var open = !!S.more[name];
      return b('an-link an-more', 'more-' + name, open ? U.showLess : U.showAll, function () {
        var m = {};
        Object.keys(S.more).forEach(function (x) {
          m[x] = S.more[x];
        });
        m[name] = !open;
        ctx.set({ more: m });
      });
    }
    function cols(a, z) {
      var c = hide(el('div', 'an-cols'));
      c.appendChild(el('span', null, a));
      c.appendChild(el('span', null, z));
      return c;
    }
    function flag(o) {
      var f = hide(el('span', 'an-badge', o.id.toUpperCase()));
      f.setAttribute('data-flag', 'true');
      f.setAttribute('data-tone', String(COUNTRIES.indexOf(o.id) % 5));
      return f;
    }
    function sourceBadge(o) {
      var f = hide(el('span', 'an-badge', T.sources[o.id][1]));
      f.setAttribute('data-tone', String(CHANNELS.indexOf(CHANNEL[o.id])));
      return f;
    }

    /* ---------- the big chart ---------- */

    function chartBox() {
      var m = S.metric;
      var box = el('div', 'an-chart');
      var head = el('div', 'an-chart-head');
      var title = fill(T.chartTitle, { metric: T.kpis[m], interval: T.byInterval[INTERVALS.indexOf(iv)] });
      var ht = el('div');
      ht.appendChild(el('h3', null, title));
      var legend = el('div', 'an-legend');
      var l1 = el('span');
      l1.appendChild(hide(el('span', 'an-key')));
      l1.appendChild(el('span', null, U.current + ' (' + rangeText(R.from, R.to) + ')'));
      legend.appendChild(l1);
      if (S.compare) {
        var l2 = el('span');
        var k2 = hide(el('span', 'an-key'));
        k2.setAttribute('data-prev', 'true');
        l2.appendChild(k2);
        l2.appendChild(el('span', null, U.previous + ' (' + rangeText(R.from - R.L, R.to - R.L) + ')'));
        legend.appendChild(l2);
      }
      ht.appendChild(legend);
      head.appendChild(ht);
      var segs = el('div', 'an-seg');
      segs.setAttribute('role', 'group');
      segs.setAttribute('aria-label', U.interval);
      INTERVALS.forEach(function (x, i) {
        var k = b(
          null,
          'iv-' + i,
          T.intervals[i],
          function () {
            ctx.set({ interval: x, cross: null });
          },
          { 'aria-pressed': String(x === iv) }
        );
        if (ivs.indexOf(x) === -1) k.disabled = true;
        segs.appendChild(k);
      });
      head.appendChild(segs);
      box.appendChild(head);

      var cur = series.map(function (x) {
        return val(x, m);
      });
      var n = cur.length;
      var prev = S.compare
        ? pseries.slice(0, n).map(function (x) {
            return val(x, m);
          })
        : [];
      var top = Math.max.apply(null, cur.concat(prev).concat([0]));
      var yMax;
      if (m === 2) yMax = Math.min(1, Math.ceil((top * 1.1) / 0.1) * 0.1) || 1;
      else if (m === 3) yMax = Math.ceil((top * 1.08) / 60) * 60 || 60;
      else {
        var ex = Math.pow(10, Math.floor(Math.log(Math.max(top, 1)) / Math.LN10));
        var f = top / ex;
        yMax = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * ex;
        if (yMax < 4) yMax = 4;
      }
      var X = function (i) {
        return n === 1 ? 500 : (i * 1000) / (n - 1);
      };
      var Y = function (v) {
        return 300 - (v / yMax) * 300;
      };

      var wrap = el('div', 'an-plotwrap');
      var yAxis = hide(el('div', 'an-y'));
      [1, 0.75, 0.5, 0.25, 0].forEach(function (f) {
        var s = el('span', null, axisText(m, yMax * f));
        s.style.insetBlockStart = (1 - f) * 100 + '%';
        yAxis.appendChild(s);
      });
      wrap.appendChild(yAxis);

      var plot = el('div', 'an-plot');
      plot.tabIndex = 0;
      plot.setAttribute('data-k', 'chart');
      keyed.chart = plot;
      plot.setAttribute('role', 'slider');
      plot.setAttribute('aria-roledescription', U.chart);
      plot.setAttribute('aria-label', title);
      plot.setAttribute('aria-valuemin', '1');
      plot.setAttribute('aria-valuemax', String(n));
      [1, 0.75, 0.5, 0.25, 0].forEach(function (f) {
        var g = hide(el('span', 'an-gl'));
        g.style.insetBlockStart = (1 - f) * 100 + '%';
        if (f === 0) g.setAttribute('data-base', 'true');
        plot.appendChild(g);
      });
      var svg = sv(
        'svg',
        { viewBox: '0 0 1000 300', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'an-svg an-flip'
      );
      if (changed) svg.setAttribute('data-draw', 'true');
      var gid = 'an-grad-' + ++gradients;
      var defs = sv('defs');
      var grad = sv('linearGradient', { id: gid, x1: '0', y1: '0', x2: '0', y2: '1' });
      grad.appendChild(sv('stop', { offset: '0' }, 'an-stop-a'));
      grad.appendChild(sv('stop', { offset: '1' }, 'an-stop-b'));
      defs.appendChild(grad);
      svg.appendChild(defs);
      var pts = cur.map(function (v, i) {
        return [X(i), Y(v)];
      });
      var line = linePath(pts);
      svg.appendChild(
        sv('path', { d: line + 'L' + X(n - 1) + ' 300L' + X(0) + ' 300Z', fill: 'url(#' + gid + ')' }, 'an-area')
      );
      if (prev.length)
        svg.appendChild(
          sv(
            'path',
            {
              d: linePath(
                prev.map(function (v, i) {
                  return [X(i), Y(v)];
                })
              ),
              'vector-effect': 'non-scaling-stroke'
            },
            'an-prev'
          )
        );
      svg.appendChild(sv('path', { d: line, 'vector-effect': 'non-scaling-stroke' }, 'an-line'));
      plot.appendChild(svg);
      if (ctx.chart.style.labels === 'direct' && n) {
        var endLabel = hide(el('span', 'an-end', metricText(m, cur[n - 1], true)));
        endLabel.style.insetBlockStart = (Y(cur[n - 1]) / 300) * 100 + '%';
        plot.appendChild(endLabel);
      }

      var cross = hide(el('span', 'an-cross'));
      var dot = hide(el('span', 'an-dot'));
      var pdot = hide(el('span', 'an-dot'));
      pdot.setAttribute('data-prev', 'true');
      var tip = hide(el('div', 'an-tip'));
      var tipTitle = el('strong');
      var row1 = el('div', 'an-tip-row');
      row1.appendChild(el('span', 'an-key'));
      var row1Name = el('span', null, T.kpis[m]);
      var row1Val = el('b');
      row1.appendChild(row1Name);
      row1.appendChild(row1Val);
      var row2 = el('div', 'an-tip-row');
      var k2t = el('span', 'an-key');
      k2t.setAttribute('data-prev', 'true');
      row2.appendChild(k2t);
      var row2Name = el('span');
      var row2Val = el('b');
      row2.appendChild(row2Name);
      row2.appendChild(row2Val);
      var change = el('span', 'an-tip-change');
      tip.appendChild(tipTitle);
      tip.appendChild(row1);
      tip.appendChild(row2);
      tip.appendChild(change);
      [cross, pdot, dot, tip].forEach(function (x) {
        x.hidden = true;
        plot.appendChild(x);
      });

      var at = S.cross && S.cross.sig === sig ? S.cross.i : null;
      function show(i) {
        i = clamp(i, 0, n - 1);
        at = i;
        ctx.keep({ cross: { sig: sig, i: i } });
        var x = n === 1 ? 50 : (i / (n - 1)) * 100;
        cross.hidden = false;
        cross.style.insetInlineStart = x + '%';
        dot.hidden = false;
        dot.style.insetInlineStart = x + '%';
        dot.style.insetBlockStart = (Y(cur[i]) / 300) * 100 + '%';
        var bk = series[i];
        tipTitle.textContent = bucketTitle(bk, iv);
        row1Val.textContent = metricText(m, cur[i]);
        if (prev.length && i < prev.length) {
          pdot.hidden = false;
          pdot.style.insetInlineStart = x + '%';
          pdot.style.insetBlockStart = (Y(prev[i]) / 300) * 100 + '%';
          row2.hidden = false;
          row2Name.textContent = bucketTitle(pseries[i], iv);
          row2Val.textContent = metricText(m, prev[i]);
          var ch = prev[i] ? (cur[i] - prev[i]) / prev[i] : null;
          change.hidden = ch == null;
          if (ch != null) {
            var dt = ctx.deltaText(Math.round(ch * 1000) / 10);
            change.textContent = (dt.arrow ? dt.arrow + ' ' : '') + dt.text + ' ' + U.vsPrev;
          }
        } else {
          pdot.hidden = true;
          row2.hidden = true;
          change.hidden = true;
        }
        tip.hidden = false;
        var shift = x < 18 ? 0 : x > 82 ? 100 : 50;
        tip.style.insetInlineStart = x + '%';
        tip.style.transform = 'translateX(' + (rtl ? shift : -shift) + '%)';
        tip.style.marginInlineStart = shift === 0 ? '10px' : shift === 100 ? '-10px' : '0';
        plot.setAttribute('aria-valuenow', String(i + 1));
        plot.setAttribute('aria-valuetext', describe(i));
      }
      function describe(i) {
        var text = bucketTitle(series[i], iv) + ': ' + T.kpis[m] + ' ' + metricText(m, cur[i]);
        if (prev.length && i < prev.length) text += ' (' + U.previous + ' ' + metricText(m, prev[i]) + ')';
        return text;
      }
      function hideTip() {
        [cross, dot, pdot, tip].forEach(function (x) {
          x.hidden = true;
        });
      }
      function idxAt(clientX) {
        var r = plot.getBoundingClientRect();
        var f = rtl ? (r.right - clientX) / r.width : (clientX - r.left) / r.width;
        return Math.round(clamp(f, 0, 1) * (n - 1));
      }
      plot.addEventListener('pointermove', function (e) {
        show(idxAt(e.clientX));
      });
      plot.addEventListener('pointerdown', function (e) {
        show(idxAt(e.clientX));
      });
      plot.addEventListener('pointerleave', function () {
        if (plot.getRootNode().activeElement !== plot) hideTip();
      });
      plot.addEventListener('focus', function () {
        show(at == null ? n - 1 : at);
      });
      plot.addEventListener('blur', hideTip);
      plot.addEventListener('keydown', function (e) {
        var i = at == null ? n - 1 : at;
        var big = Math.max(1, Math.round(n / 10));
        var map = {
          ArrowRight: rtl ? -1 : 1,
          ArrowLeft: rtl ? 1 : -1,
          ArrowUp: 1,
          ArrowDown: -1,
          PageUp: big,
          PageDown: -big
        };
        if (e.key === 'Home') i = 0;
        else if (e.key === 'End') i = n - 1;
        else if (map[e.key]) i += map[e.key];
        else if (e.key === 'Escape' && !tip.hidden) {
          e.preventDefault();
          hideTip();
          return;
        } else return;
        e.preventDefault();
        show(i);
      });
      plot.setAttribute('aria-valuenow', String(at == null ? n : at + 1));
      plot.setAttribute('aria-valuetext', describe(at == null ? n - 1 : at));
      wrap.appendChild(plot);

      var xs = hide(el('div', 'an-x'));
      var ticks = [];
      if (iv === 'hour' && R.L > 1)
        series.forEach(function (bk, i) {
          if (bk.h === 0) ticks.push(i);
        });
      else {
        var count = Math.min(n, 6);
        for (var t = 0; t < count; t++) ticks.push(count === 1 ? 0 : Math.round((t * (n - 1)) / (count - 1)));
      }
      ticks.forEach(function (i, j) {
        var bk = series[i];
        var label =
          iv === 'hour' && R.L === 1
            ? hourLabel(bk.h)
            : iv === 'month'
              ? T.monthsShort[dateOf(bk.d).m]
              : dayLabel(bk.d, false, true);
        var s = el('span', null, label);
        var x = n === 1 ? 50 : (i / (n - 1)) * 100;
        var shift = j === 0 && x < 5 ? 0 : j === ticks.length - 1 && x > 95 ? 100 : 50;
        s.style.insetInlineStart = x + '%';
        s.style.transform = 'translateX(' + (rtl ? shift : -shift) + '%)';
        var last = ticks.length - 1;
        if (ticks.length > 3 && j !== 0 && j !== last && j !== Math.floor(last / 2))
          s.setAttribute('data-minor', 'true');
        xs.appendChild(s);
      });
      wrap.appendChild(xs);
      box.appendChild(wrap);
      box.appendChild(el('p', 'an-hint', U.chartHint));
      return box;
    }
    function linePath(pts) {
      var r = function (x) {
        return Math.round(x * 10) / 10;
      };
      var n = pts.length;
      if (n === 1) return 'M' + r(pts[0][0]) + ' ' + r(pts[0][1]) + 'h0.1';
      if (n > 60 || ctx.chart.style.lines !== 'smooth')
        return (
          'M' +
          pts
            .map(function (p) {
              return r(p[0]) + ' ' + r(p[1]);
            })
            .join('L')
        );
      // A smooth line that never overshoots its points (monotone cubic).
      var dx = [];
      var mm = [];
      var t = [];
      var i;
      for (i = 0; i < n - 1; i++) {
        dx[i] = pts[i + 1][0] - pts[i][0];
        mm[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
      }
      t[0] = mm[0];
      t[n - 1] = mm[n - 2];
      for (i = 1; i < n - 1; i++) t[i] = mm[i - 1] * mm[i] <= 0 ? 0 : (mm[i - 1] + mm[i]) / 2;
      for (i = 0; i < n - 1; i++) {
        if (mm[i] === 0) {
          t[i] = 0;
          t[i + 1] = 0;
          continue;
        }
        var a = t[i] / mm[i];
        var z = t[i + 1] / mm[i];
        var s = a * a + z * z;
        if (s > 9) {
          var tau = 3 / Math.sqrt(s);
          t[i] = tau * a * mm[i];
          t[i + 1] = tau * z * mm[i];
        }
      }
      var d = 'M' + r(pts[0][0]) + ' ' + r(pts[0][1]);
      for (i = 0; i < n - 1; i++) {
        var h = dx[i] / 3;
        d +=
          'C' +
          r(pts[i][0] + h) +
          ' ' +
          r(pts[i][1] + t[i] * h) +
          ' ' +
          r(pts[i + 1][0] - h) +
          ' ' +
          r(pts[i + 1][1] - t[i + 1] * h) +
          ' ' +
          r(pts[i + 1][0]) +
          ' ' +
          r(pts[i + 1][1]);
      }
      return d;
    }
    function spark(m) {
      var vals = series.map(function (x) {
        return val(x, m);
      });
      if (vals.length > 24) {
        var size = vals.length / 24;
        var out = [];
        for (var i = 0; i < 24; i++) {
          var part = vals.slice(Math.floor(i * size), Math.floor((i + 1) * size));
          out.push(sum(part) / (part.length || 1));
        }
        vals = out;
      }
      var hi = Math.max.apply(null, vals);
      var lo = Math.min.apply(null, vals);
      var span = hi - lo || 1;
      var s = sv(
        'svg',
        { viewBox: '0 0 100 28', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'an-spark an-flip'
      );
      s.appendChild(
        sv('polyline', {
          points: vals
            .map(function (v, i) {
              return (
                (vals.length === 1 ? 50 : (i * 100) / (vals.length - 1)).toFixed(1) +
                ',' +
                (26 - ((v - lo) / span) * 24).toFixed(1)
              );
            })
            .join(' '),
          'vector-effect': 'non-scaling-stroke'
        })
      );
      return s;
    }
    // The change against the period before, as the chart style marks it (ctx.delta); a bounce rate that falls is good.
    function delta(m, cur, prev) {
      if (!prev || !cur) {
        var none = el('span', 'an-delta');
        none.setAttribute('data-tone', 'flat');
        none.appendChild(el('span', null, '–'));
        return none;
      }
      var ch = (cur - prev) / prev;
      var size = Math.abs(ch) < 0.005 ? 0 : Math.abs(ch) < 0.1 ? Math.round(ch * 1000) / 10 : Math.round(ch * 100);
      var d = ctx.delta(size, { inverse: m === 2 });
      d.appendChild(vh(U.vsPrev));
      return d;
    }
    function kpis() {
      var kp = el('div', 'an-kpis');
      kp.setAttribute('role', 'group');
      kp.setAttribute('aria-label', T.pages[0]);
      T.kpis.forEach(function (name, m) {
        var cur = val(tot, m);
        var k = b(
          'an-kpi',
          'kpi-' + m,
          null,
          function () {
            ctx.set({ metric: m, cross: null });
          },
          { 'aria-pressed': String(S.metric === m) }
        );
        k.appendChild(el('span', 'an-kpi-name', name));
        k.appendChild(el('strong', null, metricText(m, cur, true)));
        var foot = el('span', 'an-kpi-foot');
        foot.appendChild(delta(m, cur, val(ptot, m)));
        if (!empty) foot.appendChild(spark(m));
        k.appendChild(foot);
        kp.appendChild(k);
      });
      return kp;
    }
    function emptyState() {
      var e = el('div', 'an-empty');
      if (changed) e.setAttribute('data-enter', 'true');
      var ic = hide(el('span', 'an-empty-icon'));
      ic.appendChild(ctx.icon('search'));
      e.appendChild(ic);
      e.appendChild(el('h3', null, T.empty[0]));
      e.appendChild(el('p', null, T.empty[1]));
      e.appendChild(
        b('an-alt', 'empty-clear', T.empty[2], function () {
          ctx.set({ filters: [], segment: 0, focus: 'add-filter' });
        })
      );
      return e;
    }

    /* ---------- the pages ---------- */

    function overview() {
      var card = el('section', 'an-card');
      card.appendChild(kpis());
      if (empty) {
        card.appendChild(emptyState());
        main.appendChild(card);
        return;
      }
      card.appendChild(chartBox());
      main.appendChild(card);

      var grid = el('div', 'an-grid');
      var visitors = tot.v;

      var P = T.panels.pages;
      var pp = panel(
        P[0],
        tabs('an-tabs', P[1], S.ptab, 'ptab-', function (i) {
          ctx.set({ ptab: i });
        }),
        pageEnter
      );
      var plist = dist(S, ['page', 'entry', 'exit'][S.ptab]);
      pp.appendChild(cols(T.dims.page, U.visitors));
      pp.appendChild(rowsOf(plist, { dim: 'page', k: 'page-', path: true, total: visitors, limit: 6, more: 'pages' }));
      var mp = moreKey(plist, 6, 'pages');
      if (mp) pp.appendChild(mp);
      grid.appendChild(pp);

      var SO = T.panels.sources;
      var sp2 = panel(
        SO[0],
        tabs('an-tabs', SO[1], S.stab, 'stab-', function (i) {
          ctx.set({ stab: i });
        }),
        pageEnter
      );
      var slist = dist(S, 'source');
      if (S.stab === 0) {
        sp2.appendChild(cols(T.dims.source, U.visitors));
        sp2.appendChild(
          rowsOf(slist, { dim: 'source', k: 'src-', badge: sourceBadge, total: visitors, limit: 6, more: 'sources' })
        );
        var ms = moreKey(slist, 6, 'sources');
        if (ms) sp2.appendChild(ms);
      } else {
        var byCh = CHANNELS.map(function (c, i) {
          return {
            id: c,
            i: i,
            share: sum(
              slist
                .filter(function (o) {
                  return CHANNEL[o.id] === c;
                })
                .map(function (o) {
                  return o.share;
                })
            )
          };
        })
          .filter(function (o) {
            return o.share > 0;
          })
          .sort(function (a, z) {
            return z.share - a.share;
          });
        var stack = hide(el('div', 'an-stack'));
        byCh.forEach(function (o) {
          var s = el('span', 'an-tone-' + o.i);
          s.style.inlineSize = (o.share * 100).toFixed(1) + '%';
          stack.appendChild(s);
        });
        sp2.appendChild(stack);
        sp2.appendChild(cols(T.panels.channel, U.visitors));
        var chRows = rowsOf(
          byCh.map(function (o) {
            return { id: o.id, i: o.i, share: o.share };
          }),
          {
            total: visitors,
            of: 'channel',
            badge: function (o) {
              return hide(el('span', 'an-swatch an-tone-' + o.i));
            }
          }
        );
        sp2.appendChild(chRows);
      }
      grid.appendChild(sp2);

      var CO = T.panels.countries;
      var cp = panel(CO[0], null, pageEnter);
      cp.classList.add('an-wide');
      var clist = dist(S, 'country');
      var split = el('div', 'an-split');
      split.appendChild(map(clist, visitors, CO[1]));
      var side = el('div', 'an-side');
      side.appendChild(cols(T.dims.country, U.visitors));
      side.appendChild(
        rowsOf(clist, { dim: 'country', k: 'cty-', badge: flag, total: visitors, limit: 5, more: 'countries' })
      );
      var mc = moreKey(clist, 5, 'countries');
      if (mc) side.appendChild(mc);
      split.appendChild(side);
      cp.appendChild(split);
      grid.appendChild(cp);

      var DV = T.panels.devices;
      var dp = panel(
        DV[0],
        tabs('an-tabs', DV[1], S.dtab, 'dtab-', function (i) {
          ctx.set({ dtab: i });
        }),
        pageEnter
      );
      if (S.dtab === 0) {
        var dlist = dist(S, 'device');
        var drow = el('div', 'an-donut-row');
        drow.appendChild(donut(dlist, visitors));
        drow.appendChild(
          rowsOf(dlist, {
            dim: 'device',
            k: 'dev-',
            total: visitors,
            badge: function (o) {
              return hide(el('span', 'an-swatch an-tone-' + DEVICES.indexOf(o.id)));
            }
          })
        );
        dp.appendChild(drow);
      } else if (S.dtab === 1) {
        dp.appendChild(cols(T.dims.browser, U.visitors));
        dp.appendChild(rowsOf(dist(S, 'browser'), { of: 'browser', total: visitors }));
      } else {
        dp.appendChild(cols(T.dims.os, U.visitors));
        dp.appendChild(rowsOf(dist(S, 'os'), { of: 'os', total: visitors }));
      }
      grid.appendChild(dp);

      var F = T.funnels[S.site][0];
      var counts = funnelCounts(S.site, 0, visitors, C.key);
      var fpn = panel(
        F[0],
        b('an-link', 'open-funnels', T.panels.funnel, function () {
          go('funnels', { funnel: 0 });
        }),
        pageEnter
      );
      var steps = el('ol', 'an-steps');
      counts.forEach(function (c, i) {
        var li = el('li');
        var line = el('div', 'an-steps-line');
        line.appendChild(el('span', null, F[1][i]));
        var right = el('span');
        right.appendChild(el('b', null, int(c)));
        if (i > 0 && counts[i - 1]) {
          right.appendChild(document.createTextNode(' · '));
          right.appendChild(el('span', 'an-drop', fill(T.funnel.dropped, { p: pct(1 - c / counts[i - 1]) })));
        }
        line.appendChild(right);
        li.appendChild(line);
        var mtr = hide(el('span', 'an-meter'));
        var fl = el('span', 'an-bar-fill');
        fl.style.inlineSize = (counts[0] ? (c / counts[0]) * 100 : 0).toFixed(1) + '%';
        if (changed) fl.setAttribute('data-grow', 'true');
        mtr.appendChild(fl);
        li.appendChild(mtr);
        steps.appendChild(li);
      });
      fpn.appendChild(steps);
      fpn.classList.add('an-wide');
      var funnelPanel = fpn;

      var G = T.panels.goals;
      var gp = panel(
        G[0],
        b('an-link', 'manage-goals', G[1], function () {
          go('settings', { settingsTab: 2 });
        }),
        pageEnter
      );
      var goals = goalRows(visitors, tot.c);
      if (!goals.length) gp.appendChild(el('p', 'an-nodata', T.settings.goals.empty));
      else {
        var tbl = el('table', 'an-table');
        var thead = el('thead');
        var hr = el('tr');
        [G[2], G[3], G[4]].forEach(function (h) {
          var th = el('th', null, h);
          th.setAttribute('scope', 'col');
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        tbl.appendChild(thead);
        var tbody = el('tbody');
        goals.forEach(function (g) {
          var tr = el('tr');
          tr.appendChild(el('td', null, g.name));
          tr.appendChild(el('td', null, int(g.n)));
          tr.appendChild(el('td', null, pct(visitors ? g.n / visitors : 0, 1)));
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);
        gp.appendChild(tbl);
      }
      grid.appendChild(gp);
      grid.appendChild(funnelPanel);
      main.appendChild(grid);
    }
    // The goals of the site with their conversions in the period on screen (the first default goal is the
    // «Conversions» number).
    function goalRows(visitors, conversions, plain) {
      return S.goals[S.site].map(function (g) {
        if (typeof g === 'number') {
          var rate = SITES[S.site].goals[g];
          var lean = C.key && !plain ? 0.6 + 0.8 * hash(C.key + 'g' + g) : 1;
          return {
            name: T.goals[S.site][g][0],
            kind: T.goals[S.site][g][1],
            n: g === 0 ? conversions : visitors * rate * lean
          };
        }
        return { name: g.name, kind: g.kind, n: visitors * (0.004 + 0.03 * hash('goal' + S.site + g.name)) };
      });
    }
    function map(list, visitors, label) {
      var s = sv('svg', { viewBox: '0 0 350 136', role: 'img', 'aria-label': label }, 'an-map');
      s.appendChild(sv('path', { d: landDots() }, 'an-land'));
      var topId = list.length ? list[0].id : null;
      list
        .slice()
        .reverse()
        .forEach(function (o) {
          var at = COUNTRY_AT[o.id];
          var cx = at[0] + 170;
          var cy = 80 - at[1];
          var r = 1.6 + 7 * Math.sqrt(o.share);
          var c = sv('circle', { cx: cx, cy: cy, r: r.toFixed(2) }, 'an-spot');
          var on = S.filters.some(function (f) {
            return f.dim === 'country' && f.id === o.id;
          });
          if (on) c.setAttribute('data-on', 'true');
          var t = sv('title');
          t.textContent = T.countries[o.id] + ': ' + int(visitors * o.share);
          c.appendChild(t);
          c.addEventListener('click', function () {
            setFilter('country', o.id);
          });
          s.appendChild(c);
          if (o.id === topId) s.appendChild(sv('circle', { cx: cx, cy: cy, r: r.toFixed(2) }, 'an-ring'));
        });
      return s;
    }
    function donut(list, visitors) {
      var box = el('div', 'an-donut');
      if (changed) box.setAttribute('data-enter', 'true');
      var s = sv('svg', { viewBox: '0 0 42 42', 'aria-hidden': 'true', focusable: 'false' });
      s.appendChild(sv('circle', { cx: 21, cy: 21, r: 15.9155 }, 'an-hole'));
      var at = 0;
      list.forEach(function (o) {
        var len = o.share * 100;
        var gap = list.length > 1 ? 0.8 : 0;
        s.appendChild(
          sv(
            'circle',
            {
              cx: 21,
              cy: 21,
              r: 15.9155,
              'stroke-dasharray': Math.max(0, len - gap).toFixed(2) + ' ' + (100 - Math.max(0, len - gap)).toFixed(2),
              'stroke-dashoffset': (-at).toFixed(2)
            },
            'an-c' + DEVICES.indexOf(o.id)
          )
        );
        at += len;
      });
      box.appendChild(s);
      var mid = el('div', 'an-donut-mid');
      mid.appendChild(el('strong', null, big(visitors)));
      mid.appendChild(el('small', null, U.visitors));
      box.appendChild(mid);
      return box;
    }

    // Realtime: what updates in place while the example is on screen.
    var liveParts = { big: null, bars: null, feed: null, rows: [] };
    function realtime() {
      main.appendChild(heading(T.pages[1], T.realtime.lead));
      var n = liveCount();
      var card = el('section', 'an-livecard');
      var lb = el('div', 'an-livebig');
      lb.appendChild(ctx.liveMark({ label: U.updated }));
      var bigN = el('strong', null, int(n));
      bigN.setAttribute('data-live', 'count');
      lb.appendChild(bigN);
      var phrase = el('small');
      nowPhrase(phrase, n);
      livePhrases.push(phrase);
      lb.appendChild(phrase);
      liveParts.big = bigN;
      card.appendChild(lb);

      var mins = el('div', 'an-mins');
      mins.appendChild(el('span', null, T.realtime.minutes));
      var vals = [];
      for (var i = 0; i < 30; i++)
        vals.push(Math.max(0, Math.round(n * 0.55 * (0.6 + 0.8 * hash('rt' + S.site + C.key + ':' + i)))));
      vals[29] = Math.round(n * 0.55);
      var hi = Math.max.apply(null, vals.concat([1])) * 1.15;
      var svg = sv(
        'svg',
        { viewBox: '0 0 300 80', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'an-flip'
      );
      vals.forEach(function (v, j) {
        var h = Math.max(1.5, (v / hi) * 78);
        svg.appendChild(
          sv('rect', {
            x: j * 10 + 1,
            y: (80 - h).toFixed(1),
            width: 8,
            height: h.toFixed(1),
            rx: ctx.chart.style.bars === 'square' ? 0 : 1.5
          })
        );
      });
      liveParts.bars = { svg: svg, hi: hi };
      mins.appendChild(svg);
      var axis = hide(el('div', 'an-mins-axis'));
      axis.appendChild(el('span', null, T.realtime.ago));
      axis.appendChild(el('span', null, T.realtime.nowWord));
      mins.appendChild(axis);
      mins.appendChild(el('small', null, fill(T.realtime.last30, { n: int(sum(vals)) })));
      card.appendChild(mins);
      main.appendChild(card);

      var grid = el('div', 'an-grid an-grid3');
      [
        [T.realtime.pages, 'page'],
        [T.realtime.sources, 'source'],
        [T.realtime.countries, 'country']
      ].forEach(function (p) {
        var pn = panel(p[0], null, pageEnter);
        var list = dist(S, p[1]).slice(0, 5);
        var opts = { dim: p[1], k: 'rt-' + p[1] + '-', total: n, path: p[1] === 'page' };
        if (p[1] === 'country') opts.badge = flag;
        if (p[1] === 'source') opts.badge = sourceBadge;
        var rows = rowsOf(list, opts);
        Array.prototype.forEach.call(rows.querySelectorAll('.an-row > b'), function (node, i) {
          liveParts.rows.push({ node: node, share: list[i].share });
        });
        pn.appendChild(rows);
        grid.appendChild(pn);
      });
      main.appendChild(grid);

      var fp = panel(T.realtime.feed, null, pageEnter);
      var feed = el('ul', 'an-feed');
      feed.setAttribute('data-scroll', 'feed');
      var now = Date.now();
      [5, 18, 31, 47, 66, 90].forEach(function (ago, j) {
        feed.appendChild(visitRow(hash('feed' + S.site + ':' + j), now - ago * 1000, false));
      });
      liveParts.feed = feed;
      fp.appendChild(feed);
      main.appendChild(fp);
    }
    function pickBy(list, r) {
      var acc = 0;
      for (var i = 0; i < list.length; i++) {
        acc += list[i].share;
        if (r <= acc) return list[i];
      }
      return list[list.length - 1];
    }
    function visitRow(r, when, isNew) {
      var li = el('li');
      if (isNew) li.setAttribute('data-new', 'true');
      li.setAttribute('data-when', String(when));
      var pages = dist(S, 'page');
      var devices = dist(S, 'device');
      var countries = dist(S, 'country');
      var country = pickBy(countries, (r * 7.13) % 1) || { id: 'sa' };
      var cities = T.realtime.cities;
      var city =
        country.id === 'ae'
          ? cities[7]
          : country.id === 'kw'
            ? cities[8]
            : country.id === 'eg'
              ? cities[9]
              : country.id === 'sa'
                ? cities[Math.floor(((r * 13.7) % 1) * 7)]
                : T.countries[country.id];
      var dev = pickBy(devices, (r * 3.31) % 1) || { id: 'mobile' };
      var page = pickBy(pages, r) || { id: '/' };
      li.appendChild(flag({ id: country.id }));
      var tx = el('span');
      tx.appendChild(el('span', null, city + ' · ' + T.devices[dev.id] + ' · '));
      tx.appendChild(bdi(page.id, 'an-path'));
      li.appendChild(tx);
      li.appendChild(el('small', null, agoText(Date.now() - when)));
      return li;
    }
    function agoText(ms) {
      var s = Math.max(1, Math.round(ms / 1000));
      return s < 60
        ? fill(T.realtime.secs, { n: ctx.num(s) })
        : fill(T.realtime.mins, { n: ctx.num(Math.floor(s / 60)) });
    }

    function funnels() {
      var list = T.funnels[S.site];
      var g = el('div', 'an-seg');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', T.funnel.pick);
      list.forEach(function (f, i) {
        g.appendChild(
          b(
            null,
            'funnel-' + i,
            f[0],
            function () {
              ctx.set({ funnel: i, fstep: 1 });
            },
            { 'aria-pressed': String(S.funnel === i) }
          )
        );
      });
      main.appendChild(heading(T.pages[2], T.funnel.lead, g));
      if (empty) {
        var card0 = el('section', 'an-card');
        card0.appendChild(emptyState());
        main.appendChild(card0);
        return;
      }
      var fi = Math.min(S.funnel, list.length - 1);
      var F = list[fi];
      var counts = funnelCounts(S.site, fi, tot.v, C.key);
      var pcounts = funnelCounts(S.site, fi, ptot.v, C.key);
      var first = counts[0] || 1;
      var rate = counts[counts.length - 1] / first;
      var prate = pcounts[0] ? pcounts[pcounts.length - 1] / pcounts[0] : 0;

      var stats = el('div', 'an-stats');
      [
        [T.funnel.entered, int(counts[0]), delta(0, counts[0], pcounts[0])],
        [
          T.funnel.completed,
          int(counts[counts.length - 1]),
          delta(4, counts[counts.length - 1], pcounts[pcounts.length - 1])
        ],
        [T.funnel.rate, pct(rate, 1), delta(4, rate, prate)]
      ].forEach(function (x) {
        var s = el('div', 'an-stat');
        s.appendChild(el('span', null, x[0]));
        s.appendChild(el('strong', null, x[1]));
        s.appendChild(x[2]);
        stats.appendChild(s);
      });
      main.appendChild(stats);

      var pn = panel(F[0] + ' · ' + rangeText(R.from, R.to), null, pageEnter);
      var colsBox = el('div', 'an-cols-f');
      colsBox.setAttribute('role', 'group');
      colsBox.setAttribute('aria-label', T.funnel.steps);
      var narrow = el('ol', 'an-steps an-fsteps-narrow');
      var sel = clamp(S.fstep, 0, counts.length - 1);
      counts.forEach(function (c, i) {
        var col = b(
          'an-fcol',
          'fstep-' + i,
          null,
          function () {
            ctx.set({ fstep: i });
          },
          { 'aria-pressed': String(sel === i) }
        );
        var topPart = el('span', 'an-fcol-top');
        topPart.appendChild(el('b', null, int(c)));
        topPart.appendChild(el('small', null, fill(T.funnel.ofFirst, { p: pct(c / first) })));
        col.appendChild(topPart);
        var track = hide(el('span', 'an-ftrack'));
        var f = el('span');
        f.style.blockSize = ((c / first) * 100).toFixed(1) + '%';
        if (changed || pageEnter) f.setAttribute('data-grow', 'true');
        track.appendChild(f);
        col.appendChild(track);
        var bottom = el('span');
        bottom.appendChild(el('span', 'an-fcol-name', i + 1 + '. ' + F[1][i]));
        bottom.appendChild(el('br'));
        var drop = el(
          'span',
          'an-fcol-drop',
          i === 0 ? '—' : fill(T.funnel.dropped, { p: pct(counts[i - 1] ? 1 - c / counts[i - 1] : 0) })
        );
        if (i === 0) drop.setAttribute('data-first', 'true');
        bottom.appendChild(drop);
        col.appendChild(bottom);
        colsBox.appendChild(col);

        var li = el('li');
        var line = el('div', 'an-steps-line');
        line.appendChild(el('span', null, i + 1 + '. ' + F[1][i]));
        var right = el('span');
        right.appendChild(el('b', null, int(c)));
        if (i > 0) {
          right.appendChild(document.createTextNode(' · '));
          right.appendChild(
            el('span', 'an-drop', fill(T.funnel.dropped, { p: pct(counts[i - 1] ? 1 - c / counts[i - 1] : 0) }))
          );
        }
        line.appendChild(right);
        li.appendChild(line);
        var mtr = hide(el('span', 'an-meter'));
        var fl = el('span', 'an-bar-fill');
        fl.style.inlineSize = ((c / first) * 100).toFixed(1) + '%';
        if (changed || pageEnter) fl.setAttribute('data-grow', 'true');
        mtr.appendChild(fl);
        li.appendChild(mtr);
        narrow.appendChild(li);
      });
      pn.appendChild(colsBox);
      pn.appendChild(narrow);
      var detail =
        sel === 0
          ? fill(T.funnel.first, { n: int(counts[0]) })
          : fill(T.funnel.detail, {
              a: F[1][sel - 1],
              b: F[1][sel],
              n: int(counts[sel]),
              m: int(counts[sel - 1] - counts[sel])
            });
      var dt = el('p', 'an-hint', detail);
      dt.setAttribute('aria-live', 'polite');
      pn.appendChild(dt);
      var worst = 1;
      for (var i = 2; i < counts.length; i++)
        if (counts[i - 1] && 1 - counts[i] / counts[i - 1] > 1 - counts[worst] / (counts[worst - 1] || 1)) worst = i;
      pn.appendChild(
        el(
          'p',
          'an-note',
          fill(T.funnel.biggest, {
            a: F[1][worst - 1],
            b: F[1][worst],
            p: pct(counts[worst - 1] ? 1 - counts[worst] / counts[worst - 1] : 0)
          })
        )
      );
      main.appendChild(pn);

      var tp = panel(T.funnel.steps, null, pageEnter);
      var tbl = el('table', 'an-table');
      var thead = el('thead');
      var hr = el('tr');
      T.funnel.head.forEach(function (h) {
        var th = el('th', null, h);
        th.setAttribute('scope', 'col');
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      tbl.appendChild(thead);
      var tbody = el('tbody');
      counts.forEach(function (c, i) {
        var tr = el('tr');
        tr.appendChild(el('td', null, i + 1 + '. ' + F[1][i]));
        tr.appendChild(el('td', null, int(c)));
        var next = counts[i + 1];
        tr.appendChild(el('td', null, next == null ? '—' : pct(c ? next / c : 0)));
        tr.appendChild(el('td', null, next == null ? '—' : int(c - next)));
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      tp.appendChild(tbl);
      main.appendChild(tp);
    }

    function settings() {
      var X = T.settings;
      var lead = el('p');
      lead.appendChild(document.createTextNode(siteName(S.site) + ' · '));
      lead.appendChild(bdi(site.domain));
      main.appendChild(heading(X.title, lead));
      var card = el('section', 'an-panel');
      card.appendChild(
        tabs('an-stabs', X.tabs, S.settingsTab, 'set-tab-', function (i) {
          ctx.set({ settingsTab: i });
        })
      );
      var body = el('div', 'an-form');
      body.setAttribute('role', 'tabpanel');
      card.appendChild(body);
      main.appendChild(card);

      if (S.settingsTab === 0) {
        var G = X.general;
        var draft = S.nameDraft[S.site] == null ? siteName(S.site) : S.nameDraft[S.site];
        var nm = input('set-name', draft, function (v) {
          ctx.keep(function (s) {
            s.nameDraft = s.nameDraft.slice();
            s.nameDraft[s.site] = v;
          });
        });
        var dm = input('set-domain', site.domain, null, 'text', true);
        dm.readOnly = true;
        var r2 = el('div', 'an-row2');
        r2.appendChild(field(G.name, nm, S.nameError ? U.required : null));
        r2.appendChild(field(G.domain, dm));
        body.appendChild(r2);
        body.appendChild(
          field(
            G.zone,
            select('set-zone', G.zones, S.zones[S.site], function (v) {
              ctx.set(function (s) {
                s.zones = s.zones.slice();
                s.zones[s.site] = v;
              });
            })
          )
        );
        var sws = el('div', 'an-box');
        G.switches.forEach(function (x, i) {
          sws.appendChild(
            switchKey('set-sw-' + i, S.switches[S.site][i], x[0], x[1], function () {
              ctx.set(function (s) {
                s.switches = s.switches.map(function (row) {
                  return row.slice();
                });
                s.switches[s.site][i] = !s.switches[s.site][i];
              });
            })
          );
        });
        body.appendChild(sws);
        body.appendChild(
          primary(U.save, 'set-save', function () {
            var v = (S.nameDraft[S.site] == null ? siteName(S.site) : S.nameDraft[S.site]).trim();
            if (!v) return ctx.set({ nameError: true, focus: 'set-name' });
            ctx.set(function (s) {
              s.names = s.names.slice();
              s.names[s.site] = v === T.sites[s.site][0] ? null : v;
              s.nameDraft = s.nameDraft.slice();
              s.nameDraft[s.site] = null;
              s.nameError = false;
            });
            toast('saved');
          })
        );
      } else if (S.settingsTab === 1) {
        var K = X.tracking;
        var p = el('p', 'an-lead');
        p.appendChild(document.createTextNode(K.lead[0] + ' '));
        var code0 = el('code');
        code0.appendChild(bdi(K.lead[1]));
        p.appendChild(code0);
        p.appendChild(document.createTextNode(' ' + K.lead[2]));
        body.appendChild(p);
        var ext = ['outbound-links', 'file-downloads', 'hash'].filter(function (x, i) {
          return S.track[i];
        });
        var src = 'https://stats.example.com/js/script' + (ext.length ? '.' + ext.join('.') : '') + '.js';
        var codeText = '<script defer data-domain="' + site.domain + '" src="' + src + '"></script>';
        var cbox = el('div', 'an-code');
        var pre = el('pre');
        pre.setAttribute('dir', 'ltr');
        pre.setAttribute('aria-label', K.label);
        var code = el('code');
        [
          ['an-tag', '<script '],
          ['an-attr', 'defer data-domain='],
          ['an-str', '"' + site.domain + '"'],
          ['an-attr', ' src='],
          ['an-str', '"' + src + '"'],
          ['an-tag', '></script>']
        ].forEach(function (x) {
          code.appendChild(el('span', x[0], x[1]));
        });
        pre.appendChild(code);
        cbox.appendChild(pre);
        var done = S.copied && S.copied > 0;
        var copy = b('an-copy', 'copy-code', null, function () {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText)
              navigator.clipboard.writeText(codeText).catch(function () {
                /* the preview may not be allowed to write: the key still says it was copied */
              });
          } catch (e) {
            /* no clipboard here */
          }
          var id = (S.copied > 0 ? S.copied : 0) + 1;
          ctx.set({ copied: id });
          ctx.later(2200, function (s) {
            if (s.copied === id) s.copied = 0;
          });
        });
        if (done) {
          copy.setAttribute('data-done', 'true');
          copy.appendChild(ctx.icon('check'));
        }
        copy.appendChild(el('span', null, done ? K.copied : K.copy));
        cbox.appendChild(copy);
        var said = el('span', 'an-vh', done ? K.copied : '');
        said.setAttribute('role', 'status');
        cbox.appendChild(said);
        body.appendChild(cbox);
        var opts = el('div', 'an-box');
        K.options.forEach(function (x, i) {
          opts.appendChild(
            switchKey('opt-' + i, S.track[i], x[0], x[1], function () {
              ctx.set(function (s) {
                s.track = s.track.slice();
                s.track[i] = !s.track[i];
              });
            })
          );
        });
        body.appendChild(opts);
        var status = el('div', 'an-status');
        var check = b('an-alt', 'verify', S.verify === 'checking' ? K.checking : K.verify, function () {
          if (S.verify === 'checking') return;
          ctx.set({ verify: 'checking' });
          ctx.later(1200, function (s) {
            s.verify = 'ok';
          });
        });
        if (S.verify === 'checking') check.disabled = true;
        status.appendChild(check);
        var msg = el('span', null, S.verify === 'ok' ? K.ok : '');
        msg.setAttribute('role', 'status');
        msg.setAttribute('data-tone', S.verify === 'ok' ? 'ok' : 'wait');
        status.appendChild(msg);
        body.appendChild(status);
      } else if (S.settingsTab === 2) {
        var Q = X.goals;
        body.appendChild(el('p', 'an-lead', Q.lead));
        var t30 = totals(daysOf(S.site, -30, -1, context({ site: S.site, segment: 0, filters: [] }), null));
        var rows = goalRows(t30.v, t30.c, true);
        var listG = el('ul', 'an-list');
        if (!rows.length) {
          var none = el('li');
          none.appendChild(el('span', 'an-hint2', Q.empty));
          listG.appendChild(none);
        }
        var addedAt = fresh('goals', S.goals[S.site].length);
        rows.forEach(function (g, i) {
          var li = el('li');
          if (addedAt && i === rows.length - 1 && typeof S.goals[S.site][i] !== 'number')
            li.setAttribute('data-enter', 'true');
          var tx = el('span', 'an-list-text');
          tx.appendChild(el('strong', null, g.name));
          tx.appendChild(el('small', null, fill(Q.count, { n: int(g.n) })));
          li.appendChild(tx);
          li.appendChild(el('span', 'an-pill', T.kinds[g.kind]));
          li.appendChild(
            ib('', 'goal-x-' + i, 'close', fill(Q.remove, { name: g.name }), function () {
              var list = S.goals[S.site].slice();
              var gone = list.splice(i, 1)[0];
              ctx.set(function (s) {
                s.goals = s.goals.slice();
                s.goals[s.site] = list;
                s.undo = { site: s.site, at: i, item: gone };
                s.focus = 'goal-name';
              });
              toast('goalRemoved', { undo: true });
            })
          );
          listG.appendChild(li);
        });
        body.appendChild(listG);
        var addRow = el('div', 'an-row2');
        var gname = input('goal-name', S.goalDraft.name, function (v) {
          ctx.keep(function (s) {
            s.goalDraft = { name: v, kind: s.goalDraft.kind };
          });
        });
        var addGoal = function () {
          var v = S.goalDraft.name.trim();
          var taken = rows.some(function (g) {
            return g.name.trim() === v;
          });
          if (!v || taken) return ctx.set({ goalError: v ? 'taken' : 'required', focus: 'goal-name' });
          ctx.set(function (s) {
            s.goals = s.goals.slice();
            s.goals[s.site] = s.goals[s.site].concat([{ name: v, kind: s.goalDraft.kind }]);
            s.goalDraft = { name: '', kind: s.goalDraft.kind };
            s.goalError = null;
            s.focus = 'goal-name';
          });
          toast('goalAdded');
        };
        gname.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            addGoal();
          }
        });
        addRow.appendChild(field(Q.name, gname, S.goalError ? (S.goalError === 'taken' ? U.taken : U.required) : null));
        addRow.appendChild(
          field(
            Q.kind,
            select('goal-kind', T.kinds, S.goalDraft.kind, function (v) {
              ctx.keep(function (s) {
                s.goalDraft = { name: s.goalDraft.name, kind: v };
              });
            })
          )
        );
        body.appendChild(addRow);
        body.appendChild(primary(Q.add, 'goal-add', addGoal));
      } else {
        var M = X.team;
        body.appendChild(el('p', 'an-lead', M.lead));
        var listT = el('ul', 'an-list');
        M.members.forEach(function (mb, i) {
          if (S.gone.indexOf(i) !== -1) return;
          var li = el('li');
          li.appendChild(hide(el('span', 'an-avatar', mb[1])));
          var tx = el('span', 'an-list-text');
          tx.appendChild(el('strong', null, i === 0 ? mb[0] + ' (' + M.you + ')' : mb[0]));
          var mail = el('small');
          mail.appendChild(bdi(mb[2]));
          tx.appendChild(mail);
          li.appendChild(tx);
          if (i === 0) li.appendChild(el('span', 'an-pill', M.roles[0]));
          else {
            var rs = select('mem-role-' + i, M.roles.slice(1), S.roles[i] - 1, function (v) {
              ctx.set(function (s) {
                s.roles = s.roles.slice();
                s.roles[i] = v + 1;
              });
            });
            rs.setAttribute('aria-label', fill(M.roleOf, { name: mb[0] }));
            li.appendChild(rs);
            li.appendChild(
              ib('', 'mem-x-' + i, 'close', fill(M.remove, { name: mb[0] }), function () {
                ctx.set({ gone: S.gone.concat([i]), focus: 'inv-email' });
                toast('removed');
              })
            );
          }
          listT.appendChild(li);
        });
        var inviteEnter = fresh('invites', S.invites.length);
        S.invites.forEach(function (iv0, i) {
          var li = el('li');
          if (inviteEnter && i === S.invites.length - 1) li.setAttribute('data-enter', 'true');
          li.appendChild(hide(el('span', 'an-avatar', iv0.email.charAt(0).toUpperCase())));
          var tx = el('span', 'an-list-text');
          tx.appendChild(bdi(iv0.email));
          tx.appendChild(el('small', null, M.roles[iv0.role]));
          li.appendChild(tx);
          var pill = el('span', 'an-pill', M.pending);
          pill.setAttribute('data-tone', 'wait');
          li.appendChild(pill);
          li.appendChild(
            ib('', 'inv-x-' + i, 'close', fill(M.revoke, { name: iv0.email }), function () {
              ctx.set({
                invites: S.invites.filter(function (x, j) {
                  return j !== i;
                }),
                focus: 'inv-email'
              });
              toast('revoked');
            })
          );
          listT.appendChild(li);
        });
        body.appendChild(listT);
        body.appendChild(el('h3', null, M.inviteTitle));
        var ir = el('div', 'an-row2');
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
        mailIn.placeholder = 'name@example.com';
        var send = function () {
          var v = S.invite.email.trim();
          if (!EMAIL.test(v)) return ctx.set({ inviteError: true, focus: 'inv-email' });
          ctx.set({
            invites: S.invites.concat([{ email: v, role: S.invite.role }]),
            invite: { email: '', role: S.invite.role },
            inviteError: false,
            focus: 'inv-email'
          });
          toast('invited');
        };
        mailIn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            send();
          }
        });
        ir.appendChild(field(M.email, mailIn, S.inviteError ? U.badEmail : null));
        ir.appendChild(
          field(
            M.role,
            select('inv-role', M.roles.slice(1), S.invite.role - 1, function (v) {
              ctx.keep(function (s) {
                s.invite = { email: s.invite.email, role: v + 1 };
              });
            })
          )
        );
        body.appendChild(ir);
        body.appendChild(primary(M.invite, 'inv-send', send));
      }
    }

    if (S.page === 'realtime') realtime();
    else if (S.page === 'funnels') funnels();
    else if (S.page === 'settings') settings();
    else overview();

    /* ---------- the layer: the narrow preview's menu and the toasts ---------- */

    var drawerEnter = fresh('drawer', S.drawer);
    if (S.drawer) {
      var veil = el('div', 'an-l an-veil');
      if (drawerEnter) veil.setAttribute('data-enter', 'true');
      veil.addEventListener('click', function (e) {
        if (e.target === veil) ctx.set({ drawer: false, focus: 'menu' });
      });
      var dr = el('div', 'an-drawer');
      dr.setAttribute('role', 'dialog');
      dr.setAttribute('aria-modal', 'true');
      dr.setAttribute('aria-labelledby', 'an-drawer-title');
      var dh = el('div', 'an-drawer-head');
      var dt = el('div', 'an-brand');
      dt.appendChild(mark());
      var dtt = el('span', null, ctx.brand);
      dtt.id = 'an-drawer-title';
      dt.appendChild(dtt);
      dh.appendChild(dt);
      dh.appendChild(
        ib('', 'drawer-close', 'close', U.close, function () {
          ctx.set({ drawer: false, focus: 'menu' });
        })
      );
      dr.appendChild(dh);
      var dn = el('nav');
      dn.setAttribute('aria-label', U.nav);
      PAGES.forEach(function (p, i) {
        var it = b(null, 'drawer-' + p, T.pages[i], function () {
          go(p, { focus: 'menu' });
        });
        if (S.page === p) it.setAttribute('aria-current', 'page');
        dn.appendChild(it);
      });
      dr.appendChild(dn);
      dr.appendChild(el('small', null, U.sites));
      SITES.forEach(function (x, i) {
        var it = b(
          'an-opt',
          'drawer-site-' + i,
          null,
          function () {
            ctx.set({ site: i, drawer: false, more: {}, funnel: 0, fstep: 1, focus: 'menu' });
          },
          { 'aria-pressed': String(S.site === i) }
        );
        it.appendChild(favicon(i));
        var tx = el('span');
        tx.appendChild(el('span', null, siteName(i)));
        var dm = el('small');
        dm.appendChild(bdi(x.domain));
        tx.appendChild(dm);
        it.appendChild(tx);
        dr.appendChild(it);
      });
      trap(dr);
      veil.appendChild(dr);
      ctx.layer.appendChild(veil);
    }

    var toastEnter = fresh('toast', (S.toast && S.toast.id) || (S.exporting ? 'x' : null));
    if (S.exporting || S.toast) {
      var wrapT = el('div', 'an-l an-toasts');
      var t = el('div', 'an-toast');
      if (toastEnter) t.setAttribute('data-enter', 'true');
      t.setAttribute('role', 'status');
      var line = el('div', 'an-toast-line');
      if (S.exporting) {
        line.appendChild(el('span', null, U.preparing));
        line.appendChild(bdi(S.exporting.file));
        line.appendChild(el('b', null, pct(S.exporting.p)));
        t.appendChild(line);
        var mtr = hide(el('span', 'an-meter'));
        var fl = el('span', 'an-bar-fill');
        fl.style.inlineSize = Math.round(S.exporting.p * 100) + '%';
        mtr.appendChild(fl);
        t.appendChild(mtr);
      } else {
        line.appendChild(ctx.icon('check'));
        line.appendChild(el('span', null, T.toasts[S.toast.k]));
        if (S.toast.file) line.appendChild(bdi(S.toast.file));
        if (S.toast.undo && S.undo)
          line.appendChild(
            b(null, 'toast-undo', U.undo, function () {
              var u = S.undo;
              ctx.set(function (s) {
                s.goals = s.goals.slice();
                var list = s.goals[u.site].slice();
                list.splice(u.at, 0, u.item);
                s.goals[u.site] = list;
                s.undo = null;
                s.toast = null;
              });
            })
          );
        t.appendChild(line);
      }
      wrapT.appendChild(t);
      ctx.layer.appendChild(wrapT);
    }

    /* ---------- «live now»: the count changes every few seconds, in place ---------- */

    if (ctx.live) {
      var anchor = rootNode;
      var tick = function () {
        if (!anchor.isConnected) return;
        var base = SITES[S.site].live;
        var cur = S.now[S.site];
        var step = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * Math.max(2, base * 0.06)));
        var next = clamp(cur + step, Math.max(1, Math.round(base * 0.7)), Math.round(base * 1.35));
        if (next === cur) next = cur > base ? cur - 1 : cur + 1;
        var now = S.now.slice();
        now[S.site] = next;
        ctx.keep({ now: now });
        var n = liveCount();
        livePhrases.forEach(function (node) {
          nowPhrase(node, n);
        });
        var shown = anchor.getRootNode().querySelectorAll('[data-live-site="' + S.site + '"]');
        Array.prototype.forEach.call(shown, function (node) {
          node.textContent = ctx.num(next);
        });
        if (liveParts.big) {
          liveParts.big.textContent = int(n);
          liveParts.big.classList.remove('an-bump');
          void liveParts.big.offsetWidth;
          liveParts.big.classList.add('an-bump');
          liveParts.rows.forEach(function (r) {
            r.node.textContent = int(n * r.share);
          });
          var rects = liveParts.bars.svg.querySelectorAll('rect');
          var lastBar = rects[rects.length - 1];
          var h = Math.max(1.5, Math.min(78, ((n * 0.55) / liveParts.bars.hi) * 78));
          lastBar.setAttribute('y', (80 - h).toFixed(1));
          lastBar.setAttribute('height', h.toFixed(1));
          if (n > 0 && dist(S, 'page').length) {
            var feed = liveParts.feed;
            feed.insertBefore(visitRow(Math.random(), Date.now(), true), feed.firstChild);
            while (feed.children.length > 6) feed.removeChild(feed.lastChild);
            Array.prototype.forEach.call(feed.children, function (li) {
              li.lastChild.textContent = agoText(Date.now() - Number(li.getAttribute('data-when')));
            });
          }
        }
        setTimeout(tick, 2600 + Math.random() * 1400);
      };
      setTimeout(tick, 3000);
    }

    focusLater();
    return rootNode;
  }

  H.scenes.analytics = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
