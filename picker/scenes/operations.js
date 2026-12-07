/*
 * Preview scene «operations» (مركز العمليات / Operations centre, add-ons batch 4): the sixth dashboard example,
 * a national delivery company's operations room. Browser: window.Hawiya.scenes.operations.
 *
 * It shows what the other five dashboards do not:
 *   - Filters in one row over the charts: a period (today, 7 days, 30 days, or a custom range picked in a small
 *     dialog of two dates, written in the identity's calendar through ctx.date), the region and the service.
 *   - Four number cards (ctx.kpi: orders, on time, average delivery time, open tickets) with their changes against
 *     the period before (ctx.delta; a delivery time or tickets that fall are good news) and sparklines.
 *   - Orders against the period before and the target: the period's bars over ghost bars of the period before, the
 *     target as a dashed line; a tooltip under the pointer or the arrow keys gives the full values and the change.
 *   - A gauge: the share delivered on time against its 95% target.
 *   - A map of Saudi Arabia's 13 regions as a hex tile cartogram (one tile each, placed roughly by geography; no map
 *     data), coloured with the identity's sequential chart colours by orders or by on time, with a legend; a tile
 *     says its figures under the pointer or the keyboard (arrow keys move between tiles) and picks the region.
 *   - A heatmap of orders by weekday and hour (a grid: the arrow keys move from cell to cell, each says its value).
 *   - Average delivery time with an alert limit the user sets: when a period crosses it, the line marks the point
 *     and a warning (or, for three periods or more, or 15% over, a danger) banner says so (ctx.alert).
 *   - The regions in a table with a sticky header and sortable columns.
 *   - An export menu (PDF, Excel, image): a moment later a toast says the file is ready (nothing is downloaded).
 *   - A big-screen (TV) mode: big numbers and the charts one at a time, turning every few seconds (a pause key, the
 *     dots pick one), and an exit key (Esc too).
 * Colours: the series are --color-chart-1 (this period) and 2 (the period before), the map and the heatmap the
 * sequential steps --color-chart-seq-1..5; the limit and the points past it the danger colour, with words. The chart
 * and number style draws the bars, line, area, grid and direct labels (ctx.chart.style, ctx.chartPath, --chart-*),
 * ctx.compact writes axis and card numbers, ctx.num and ctx.money the full values in tooltips and the table, and
 * ctx.liveMark the «مباشر» marker.
 *
 * Sample content in both preview languages. Text-only DOM, logical properties, only the identity's CSS variables
 * (the map keeps its geography in both directions; time runs from the start edge). The state holds indexes, day
 * offsets, ISO dates and what the user typed, never language text. In the first state nothing covers the page: the
 * last 30 days, all regions and services.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var TODAY = new Date(2026, 10, 30); // Monday 30 November 2026, at 14:32
  var NOW_SLOT = 7; // two-hour slots 0..6 (to 14:00) have data today
  var DAY = 86400000;
  var ROTATE = 8000; // the TV mode's turn, in ms
  var TARGET_SLA = 0.95;
  var DAILY = 4600; // the company's orders on an ordinary day
  var TARGET_DAY = 4300;
  // id, hex column (odd rows sit half a tile on), hex row, share of the orders, on-time base, delivery hours base.
  var REGIONS = [
    ['riyadh', 2, 2, 0.26, 0.962, 19],
    ['makkah', 1, 2, 0.2, 0.948, 22],
    ['eastern', 3, 2, 0.16, 0.957, 21],
    ['madinah', 0.5, 1, 0.07, 0.955, 24],
    ['qassim', 2.5, 1, 0.05, 0.944, 26],
    ['asir', 2.5, 3, 0.06, 0.931, 30],
    ['tabuk', 0, 0, 0.03, 0.918, 34],
    ['hail', 1.5, 1, 0.025, 0.936, 29],
    ['northern', 2, 0, 0.012, 0.902, 40],
    ['jazan', 2, 4, 0.04, 0.912, 33],
    ['najran', 3.5, 3, 0.02, 0.921, 32],
    ['bahah', 1.5, 3, 0.013, 0.928, 31],
    ['jouf', 1, 0, 0.017, 0.914, 36]
  ];
  var SHARE_SUM = REGIONS.reduce(function (s, r) {
    return s + r[3];
  }, 0);
  var SERVICES = [1, 0.3, 0.55, 0.15]; // all, express, standard, same day
  var SERVICE_HOURS = [1, 0.8, 1.12, 0.45];
  var WEEKDAY = [1.05, 1, 0.98, 1.02, 1.12, 0.72, 0.86]; // Sunday … Saturday
  var SLOT = [0.22, 0.1, 0.16, 0.62, 1.22, 1.42, 1.32, 1.25, 1.36, 1.5, 1.18, 0.65]; // 00:00 … 22:00
  var SLOT_SUM = SLOT.reduce(function (s, x) {
    return s + x;
  }, 0);

  var TEXT = {
    ar: {
      title: 'مركز العمليات',
      lead: 'شركة توصيل في مناطق المملكة الثلاث عشرة',
      updated: 'آخر تحديث {t}',
      company: 'نقل سريع',
      ui: {
        tv: 'شاشة العرض',
        tvExit: 'خروج من شاشة العرض',
        tvPause: 'إيقاف التنقل',
        tvPlay: 'تشغيل التنقل',
        tvPanels: 'اللوحات',
        tvHint: 'تتنقّل اللوحات كل ٨ ثوانٍ. Esc للخروج.',
        export: 'تصدير',
        exporting: 'يُجهَّز الملف…',
        exportAs: ['PDF', 'Excel', 'صورة PNG'],
        files: ['تقرير-العمليات.pdf', 'تقرير-العمليات.xlsx', 'لوحة-العمليات.png'],
        ready: 'الملف جاهز: {f}',
        close: 'إغلاق',
        chart: 'مخطط',
        apply: 'تطبيق',
        cancel: 'إلغاء',
        prev: 'الفترة السابقة',
        vsPrev: 'عن الفترة السابقة',
        all: 'الكل',
        filters: 'التصفية'
      },
      range: {
        label: 'الفترة',
        items: ['اليوم', '٧ أيام', '٣٠ يومًا', 'مخصصة'],
        custom: ['فترة مخصصة', 'من', 'إلى', 'اختر يومين بين {a} و{b}، ٣١ يومًا على الأكثر.'],
        bad: 'تاريخ البداية بعد تاريخ النهاية، أو الفترة أطول من ٣١ يومًا.'
      },
      region: 'المنطقة',
      service: 'الخدمة',
      services: ['كل الخدمات', 'سريع', 'عادي', 'في اليوم نفسه'],
      regions: {
        riyadh: ['منطقة الرياض', 'الرياض'],
        makkah: ['منطقة مكة المكرمة', 'مكة'],
        eastern: ['المنطقة الشرقية', 'الشرقية'],
        madinah: ['منطقة المدينة المنورة', 'المدينة'],
        qassim: ['منطقة القصيم', 'القصيم'],
        asir: ['منطقة عسير', 'عسير'],
        tabuk: ['منطقة تبوك', 'تبوك'],
        hail: ['منطقة حائل', 'حائل'],
        northern: ['منطقة الحدود الشمالية', 'الشمالية'],
        jazan: ['منطقة جازان', 'جازان'],
        najran: ['منطقة نجران', 'نجران'],
        bahah: ['منطقة الباحة', 'الباحة'],
        jouf: ['منطقة الجوف', 'الجوف']
      },
      kpis: ['الطلبات', 'التسليم في الموعد', 'متوسط زمن التوصيل', 'البلاغات المفتوحة'],
      hours: '{n} ساعة',
      compare: {
        title: 'الطلبات مقابل الفترة السابقة والهدف',
        keys: ['هذه الفترة', 'الفترة السابقة', 'الهدف'],
        target: 'الهدف {n}',
        hint: 'حرّك المؤشر فوق المخطط أو استخدم الأسهم.'
      },
      gauge: {
        title: 'التسليم في الموعد',
        target: 'الهدف {p}',
        above: 'أعلى من الهدف بـ {n} نقطة',
        below: 'دون الهدف بـ {n} نقطة',
        on: 'على الهدف'
      },
      map: {
        title: 'المناطق',
        metrics: ['الطلبات', 'في الموعد'],
        legend: 'أقل',
        legendHigh: 'أكثر',
        pick: 'اضغط منطقة لعرضها وحدها، واضغطها ثانية للعودة إلى الكل.',
        label: 'خريطة مناطق المملكة'
      },
      heat: {
        title: 'الطلبات حسب اليوم والساعة',
        sub: 'متوسط آخر ٤ أسابيع',
        days: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
        label: 'خريطة حرارية للطلبات حسب يوم الأسبوع والساعة'
      },
      line: {
        title: 'متوسط زمن التوصيل',
        limit: 'حد التنبيه (ساعة)',
        limitLine: 'الحد {n} ساعة',
        bad: 'اكتب عددًا بين ٦ و٩٦.',
        over: 'فوق الحد'
      },
      alert: {
        title: 'تجاوز متوسط زمن التوصيل حد التنبيه',
        body: '{n} من {m} فترات فوق {l} ساعة، أعلاها {x} ساعة ({w}).',
        show: 'عرضه في المخطط'
      },
      table: {
        title: 'أداء المناطق',
        cols: ['المنطقة', 'الطلبات', 'في الموعد', 'متوسط التوصيل', 'البلاغات', 'الحالة'],
        states: ['ضمن الهدف', 'تحت المراقبة', 'متأخرة'],
        sortBy: 'رتّب حسب {c}'
      },
      tooltips: {
        orders: 'الطلبات',
        ontime: 'في الموعد',
        hours: 'متوسط التوصيل',
        tickets: 'البلاغات'
      }
    },
    en: {
      title: 'Operations centre',
      lead: "A delivery company across the Kingdom's thirteen regions",
      updated: 'Updated {t}',
      company: 'Naql Express',
      ui: {
        tv: 'TV mode',
        tvExit: 'Exit TV mode',
        tvPause: 'Pause rotation',
        tvPlay: 'Play rotation',
        tvPanels: 'Panels',
        tvHint: 'Panels turn every 8 seconds. Esc to exit.',
        export: 'Export',
        exporting: 'Preparing the file…',
        exportAs: ['PDF', 'Excel', 'PNG image'],
        files: ['operations-report.pdf', 'operations-report.xlsx', 'operations-board.png'],
        ready: 'Your file is ready: {f}',
        close: 'Close',
        chart: 'chart',
        apply: 'Apply',
        cancel: 'Cancel',
        prev: 'Period before',
        vsPrev: 'vs the period before',
        all: 'All',
        filters: 'Filters'
      },
      range: {
        label: 'Period',
        items: ['Today', '7 days', '30 days', 'Custom'],
        custom: ['Custom period', 'From', 'To', 'Pick two days between {a} and {b}, 31 days at most.'],
        bad: 'The start is after the end, or the period is longer than 31 days.'
      },
      region: 'Region',
      service: 'Service',
      services: ['All services', 'Express', 'Standard', 'Same day'],
      regions: {
        riyadh: ['Riyadh Region', 'Riyadh'],
        makkah: ['Makkah Region', 'Makkah'],
        eastern: ['Eastern Province', 'Eastern'],
        madinah: ['Madinah Region', 'Madinah'],
        qassim: ['Qassim Region', 'Qassim'],
        asir: ['Asir Region', 'Asir'],
        tabuk: ['Tabuk Region', 'Tabuk'],
        hail: ["Ha'il Region", "Ha'il"],
        northern: ['Northern Borders Region', 'N. Borders'],
        jazan: ['Jazan Region', 'Jazan'],
        najran: ['Najran Region', 'Najran'],
        bahah: ['Al-Bahah Region', 'Al-Bahah'],
        jouf: ['Al-Jouf Region', 'Al-Jouf']
      },
      kpis: ['Orders', 'Delivered on time', 'Average delivery time', 'Open tickets'],
      hours: '{n} h',
      compare: {
        title: 'Orders against the period before and the target',
        keys: ['This period', 'Period before', 'Target'],
        target: 'Target {n}',
        hint: 'Move the pointer over the chart or use the arrow keys.'
      },
      gauge: {
        title: 'Delivered on time',
        target: 'Target {p}',
        above: '{n} points above the target',
        below: '{n} points below the target',
        on: 'On the target'
      },
      map: {
        title: 'Regions',
        metrics: ['Orders', 'On time'],
        legend: 'Fewer',
        legendHigh: 'More',
        pick: 'Press a region to show it alone, and again to go back to all.',
        label: "Map of the Kingdom's regions"
      },
      heat: {
        title: 'Orders by day and hour',
        sub: 'Average of the last 4 weeks',
        days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        label: 'Heatmap of orders by weekday and hour'
      },
      line: {
        title: 'Average delivery time',
        limit: 'Alert limit (hours)',
        limitLine: 'Limit {n} h',
        bad: 'Type a number from 6 to 96.',
        over: 'over the limit'
      },
      alert: {
        title: 'Average delivery time crossed the alert limit',
        body: '{n} of {m} periods are over {l} hours, the highest {x} hours ({w}).',
        show: 'Show it on the chart'
      },
      table: {
        title: 'Regions at a glance',
        cols: ['Region', 'Orders', 'On time', 'Avg delivery', 'Tickets', 'Status'],
        states: ['On target', 'Watch', 'Late'],
        sortBy: 'Sort by {c}'
      },
      tooltips: {
        orders: 'Orders',
        ontime: 'On time',
        hours: 'Avg delivery',
        tickets: 'Tickets'
      }
    }
  };

  var CSS = [
    // Plain keys and fields take the scene's look; the recipe button keeps its own (low specificity on purpose).
    ':where(.op-app, .sc-layer) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.op-app, .sc-layer) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    '.op-app { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-5); min-block-size: 100%; background: var(--color-background); }',
    '.op-app[inert] { pointer-events: none; }',
    // The header.
    '.op-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.op-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.2; }',
    '.op-head p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); margin-block-start: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-actions { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.op-alt { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 600; }',
    '.op-alt:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.op-alt[aria-busy="true"] { color: var(--color-muted-text); }',
    '.op-menu { position: absolute; z-index: 6; inset-block-start: calc(100% + var(--space-1)); inset-inline-start: 0; display: grid; min-inline-size: 11rem; padding: var(--space-1); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); }',
    '.op-menu > button { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-sm); text-align: start; }',
    '.op-menu > button:hover, .op-menu > button:focus-visible { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    // The filters: one row over the charts.
    '.op-filters { position: relative; display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-2) var(--space-3); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.op-filter { display: grid; gap: 2px; min-inline-size: 0; font-size: var(--sc-small); }',
    '.op-filter > span { color: var(--color-muted-text); font-weight: 600; }',
    '.op-filters .hw-field { min-inline-size: min(11rem, 100%); flex: 0 1 12rem; }',
    '.op-seg { display: inline-flex; flex-wrap: wrap; justify-self: start; gap: 2px; padding: 2px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.op-panel-head > .op-seg { flex: none; flex-wrap: nowrap; }',
    '.op-seg > button { white-space: nowrap; padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-surface); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.op-when { align-self: center; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    // The custom period dialog.
    // The dialog sits in the middle of the window, or from its top when the window is short (the veil scrolls).
    '.op-veil { display: grid; justify-items: center; align-items: start; overflow-y: auto; padding: var(--space-3); background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.op-dialog { display: grid; gap: var(--space-3); margin-block: auto; inline-size: min(24rem, 100%); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.op-dialog h3 { margin: 0; font-size: var(--sc-h3); }',
    '.op-dialog p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-dates { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); gap: var(--space-3); }',
    '.op-dialog-keys { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); }',
    '.op-error { color: var(--color-danger); font-size: var(--sc-small); font-weight: 700; }',
    // Panels.
    '.op-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '@container scene (min-width: 52rem) { .op-grid { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); } .op-grid[data-even="true"] { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    '.op-panel { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); min-inline-size: 0; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.op-panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.op-panel-head > div { display: grid; min-inline-size: 0; }',
    '.op-panel h3 { margin: 0; font-size: var(--sc-h3); line-height: 1.3; }',
    '.op-panel-head small, .op-hint { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-hint { margin: 0; }',
    '.op-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-legend > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.op-key { flex: none; inline-size: 0.75em; block-size: 0.75em; border-radius: 3px; background: var(--color-chart-1); }',
    '.op-key[data-s="prev"] { background: color-mix(in srgb, var(--color-chart-2) 30%, var(--color-surface)); box-shadow: inset 0 0 0 1.5px var(--color-chart-2); }',
    '.op-key[data-s="target"] { block-size: 0; border-radius: 0; background: none; border-block-start: 2px dashed var(--color-on-surface); }',
    '.op-key[data-s="limit"] { block-size: 0; border-radius: 0; background: none; border-block-start: 2px dashed var(--color-danger); }',
    '.op-key[data-s="line"] { block-size: 0; border-radius: 0; background: none; border-block-start: var(--chart-stroke) solid var(--color-chart-1); }',
    // A plot: a value axis, the marks over grid lines, the time under them.
    '.op-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-1) var(--space-2); }',
    '.op-y { display: grid; align-content: space-between; block-size: 12rem; color: var(--color-muted-text); font-size: 0.72rem; line-height: 1; text-align: end; font-variant-numeric: tabular-nums; }',
    '.op-canvas { position: relative; block-size: 12rem; min-inline-size: 0; border-block-end: 1px solid var(--color-control-border); background: repeating-linear-gradient(to top, var(--chart-grid) 0 1px, transparent 1px 25%); touch-action: pan-y; }',
    '.op-canvas:focus-visible { outline-offset: 4px; }',
    '.op-cols { position: absolute; inset: 0; display: flex; align-items: end; gap: 2px; }',
    '.op-col { position: relative; flex: 1; display: flex; align-items: end; justify-content: center; block-size: 100%; min-inline-size: 0; border-radius: var(--radius-sm) var(--radius-sm) 0 0; background: linear-gradient(var(--chart-grid-x), var(--chart-grid-x)) 50% 0 / 1px 100% no-repeat; }',
    '.op-col[data-on="true"] { background-color: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    // The period before as a ghost bar behind this period's bar.
    '.op-ghost { position: absolute; inset-block-end: 0; inset-inline-start: 50%; inline-size: min(1.9rem, 82%); transform: translateX(-50%); border-radius: var(--chart-end) var(--chart-end) 0 0; background: color-mix(in srgb, var(--color-chart-2) 30%, var(--color-surface)); box-shadow: inset 0 0 0 1.5px var(--color-chart-2); }',
    '.scene[dir="rtl"] .op-ghost { transform: translateX(50%); }',
    '.op-bar { position: relative; inline-size: min(1.1rem, 50%); border-radius: var(--chart-end) var(--chart-end) 0 0; background: var(--color-chart-1); }',
    '.op-val { position: absolute; inset-block-end: calc(100% + 3px); inset-inline-start: 50%; transform: translateX(-50%); padding-inline: 2px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-surface) 85%, transparent); border-radius: 2px; font-size: 0.68rem; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; pointer-events: none; }',
    '.scene[dir="rtl"] .op-val { transform: translateX(50%); }',
    '.op-val[data-edge] { transform: none; }',
    '.op-val[data-edge="start"] { inset-inline-start: 0; }',
    '.op-val[data-edge="end"] { inset-inline-start: auto; inset-inline-end: 0; }',
    '.op-rule { position: absolute; z-index: 1; inset-inline: 0; block-size: 0; border-block-start: 2px dashed var(--color-on-surface); pointer-events: none; }',
    '.op-rule[data-rule="limit"] { border-block-start-color: var(--color-danger); }',
    '.op-rule > span { position: absolute; inset-inline-start: 0; inset-block-end: 3px; padding-inline: var(--space-1); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-surface) 88%, transparent); border-radius: var(--radius-sm); font-size: 0.7rem; font-weight: 700; white-space: nowrap; }',
    '.op-rule[data-rule="limit"] > span { color: var(--color-danger); }',
    '.op-x { display: flex; justify-content: space-between; gap: var(--space-2); grid-column: 2; color: var(--color-muted-text); font-size: 0.72rem; font-variant-numeric: tabular-nums; }',
    '.op-svg { position: absolute; inset: 0; display: block; inline-size: 100%; block-size: 100%; overflow: visible; }',
    '.scene[dir="rtl"] .op-svg { transform: scaleX(-1); }',
    '.op-line { fill: none; stroke: var(--color-chart-1); stroke-width: var(--chart-stroke); stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }',
    '.op-area { fill: var(--color-chart-1); fill-opacity: var(--chart-area); stroke: none; }',
    '.op-dot { position: absolute; inset-inline-start: 50%; inline-size: 0.6rem; block-size: 0.6rem; margin-block-start: -0.3rem; margin-inline-start: -0.3rem; border-radius: 50%; background: var(--color-chart-1); border: 2px solid var(--color-surface); }',
    // A point past the limit: the danger colour with a ring, and words in its tooltip.
    '.op-dot[data-over="true"] { inline-size: 0.8rem; block-size: 0.8rem; margin-block-start: -0.4rem; margin-inline-start: -0.4rem; background: var(--color-danger); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-danger) 30%, transparent); }',
    '.op-tip { position: absolute; z-index: 4; display: grid; gap: 2px; inline-size: max-content; max-inline-size: min(15rem, 90%); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); line-height: 1.4; pointer-events: none; }',
    '.op-tip[hidden] { display: none; }',
    '.op-tip strong { font-weight: 700; }',
    '.op-tip-row { display: flex; align-items: center; gap: var(--space-2); }',
    '.op-tip-row > b { margin-inline-start: auto; padding-inline-start: var(--space-2); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.op-tip .op-key { box-shadow: 0 0 0 1px var(--color-background); }',
    // The gauge.
    '.op-gauge { position: relative; display: grid; justify-items: center; }',
    '.op-gauge svg { inline-size: min(15rem, 100%); block-size: auto; overflow: visible; }',
    '.scene[dir="rtl"] .op-gauge svg { transform: scaleX(-1); }',
    '.op-arc-track { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 10%, transparent); stroke-width: 16; }',
    '.op-arc { fill: none; stroke: var(--color-chart-1); stroke-width: 16; }',
    '.scene[data-chart-bars="rounded"] .op-arc, .scene[data-chart-bars="rounded"] .op-arc-track { stroke-linecap: round; }',
    '.op-tick { stroke: var(--color-on-surface); stroke-width: 3; stroke-linecap: round; }',
    '.op-gauge-mid { position: absolute; inset-block-end: 0; inset-inline: 0; display: grid; justify-items: center; line-height: 1.15; text-align: center; }',
    '.op-gauge-mid strong { font-family: var(--font-numerals); font-size: var(--sc-h1); font-variant-numeric: tabular-nums; }',
    '.op-gauge-mid small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-standing { display: inline-flex; align-items: center; justify-self: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; }',
    '.op-standing::before { content: ""; flex: none; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-success); }',
    '.op-standing[data-tone="below"]::before { background: var(--color-warning); }',
    // The map: a hex tile per region, in its place on the map whatever the page direction.
    '.op-map { position: relative; display: grid; justify-items: center; }',
    '.op-map svg { display: block; inline-size: min(22rem, 100%); block-size: auto; overflow: visible; }',
    '.op-tile { cursor: pointer; outline: none; }',
    '.op-tile polygon { stroke: var(--color-surface); stroke-width: 2; transition: stroke 0.15s; }',
    '.op-tile[data-step="1"] polygon { fill: var(--color-chart-seq-1); } .op-tile[data-step="2"] polygon { fill: var(--color-chart-seq-2); } .op-tile[data-step="3"] polygon { fill: var(--color-chart-seq-3); } .op-tile[data-step="4"] polygon { fill: var(--color-chart-seq-4); } .op-tile[data-step="5"] polygon { fill: var(--color-chart-seq-5); }',
    '.op-tile:hover polygon { stroke: var(--color-on-surface); }',
    '.op-tile:focus-visible polygon { stroke: var(--color-focus-ring); stroke-width: 4; }',
    '.op-tile[aria-pressed="true"] polygon { stroke: var(--color-on-surface); stroke-width: 4; }',
    // The tile names sit on any step: the text colour with a ring of the surface around each letter.
    '.op-tile text { fill: var(--color-on-surface); stroke: var(--color-surface); stroke-width: 3px; paint-order: stroke; stroke-linejoin: round; font-family: var(--font-body); font-size: 9.5px; font-weight: 700; text-anchor: middle; pointer-events: none; }',
    '.op-scale { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1) var(--space-2); color: var(--color-muted-text); font-size: 0.72rem; font-variant-numeric: tabular-nums; }',
    '.op-steps { display: inline-flex; gap: 2px; }',
    '.op-steps > span { inline-size: 1.6rem; block-size: 0.7rem; border-radius: 2px; }',
    '.op-seq-1 { background: var(--color-chart-seq-1); } .op-seq-2 { background: var(--color-chart-seq-2); } .op-seq-3 { background: var(--color-chart-seq-3); } .op-seq-4 { background: var(--color-chart-seq-4); } .op-seq-5 { background: var(--color-chart-seq-5); }',
    // The heatmap: a grid of cells, one tab stop; the arrow keys move.
    '.op-heat { position: relative; display: grid; grid-template-columns: auto repeat(12, minmax(0, 1fr)); gap: 2px; font-size: 0.68rem; }',
    '.op-heat [role="row"] { display: contents; }',
    '.op-heat-day { align-self: center; padding-inline-end: var(--space-1); color: var(--color-muted-text); white-space: nowrap; }',
    '.op-cell { block-size: 1.45rem; min-inline-size: 0; border-radius: 3px; cursor: default; }',
    '.op-cell:hover { box-shadow: inset 0 0 0 2px var(--color-on-surface); }',
    '.op-cell:focus-visible { outline-offset: 1px; }',
    '.op-heat-hours { display: contents; color: var(--color-muted-text); }',
    '.op-heat-hours > span { text-align: center; font-variant-numeric: tabular-nums; overflow: hidden; }',
    // The limit field and the table.
    '.op-limit { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-2); }',
    '.op-limit .hw-field { inline-size: 9rem; }',
    '.op-tablebox { max-block-size: 19rem; overflow: auto; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.op-table { inline-size: 100%; min-inline-size: 36rem; border-collapse: separate; border-spacing: 0; font-size: var(--sc-small); }',
    '.op-table th { position: sticky; inset-block-start: 0; z-index: 1; padding: 0; text-align: start; background: var(--color-surface); border-block-end: 1px solid var(--color-control-border); }',
    '.op-table th > button { display: inline-flex; align-items: center; gap: var(--space-1); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); font-weight: 700; text-align: start; }',
    '.op-table th > button:hover { color: var(--color-on-surface); }',
    '.op-table th[aria-sort] > button { color: var(--color-on-surface); }',
    '.op-sort { inline-size: 1em; color: var(--color-accent-text); }',
    '.op-table td { padding-block: var(--space-2); padding-inline: var(--space-3); border-block-end: 1px solid var(--color-border); font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.op-table tr[data-on="true"] td { background: color-mix(in srgb, var(--color-primary) 8%, transparent); }',
    '.op-pill { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; }',
    '.op-pill::before { content: ""; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-success); }',
    '.op-pill[data-tone="1"]::before { background: var(--color-warning); }',
    '.op-pill[data-tone="2"]::before { background: var(--color-danger); }',
    // Toasts and the TV mode (in the scene's layer).
    '.op-toasts { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.op-toasts > * { pointer-events: auto; }',
    '.op-tv { container: tv / inline-size; display: grid; grid-template-rows: auto auto 1fr auto; gap: var(--space-4); padding: var(--space-5); overflow: auto; color: var(--color-on-surface); background: var(--color-background); }',
    '.op-tv-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.op-tv-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.15; }',
    '.op-tv-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.op-tv .hw-kpis { grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.op-tv .hw-kpi-value { font-size: clamp(var(--sc-h1), 4.5cqi, calc(var(--sc-h1) * 1.8)); overflow-wrap: normal; }',
    '.op-tv-stage { display: grid; }',
    '.op-tv-stage > .op-panel { align-content: center; }',
    '.op-tv-stage .op-canvas, .op-tv-stage .op-y { block-size: clamp(12rem, 40cqi, 22rem); }',
    '.op-tv-stage .op-map svg { inline-size: min(30rem, 100%); }',
    '.op-tv-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.op-dots { display: inline-flex; gap: var(--space-1); }',
    '.op-dots > button { padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.op-dots > button[aria-selected="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '@container scene (max-width: 34rem) {',
    '  .op-app { padding: var(--space-3); gap: var(--space-3); }',
    '  .op-panel { padding: var(--space-3); }',
    '  .hw-kpi-value { font-size: var(--sc-h3); }',
    '  .op-heat { grid-template-columns: auto repeat(12, minmax(0, 1fr)); gap: 1px; }',
    '  .op-heat-hours > span:nth-child(odd) { visibility: hidden; }',
    '  .op-tv { padding: var(--space-3); }',
    '}'
  ].join('\n');

  function start() {
    return {
      range: 2,
      from: '2026-11-01',
      to: '2026-11-15',
      draft: null,
      dateError: false,
      region: 0,
      service: 0,
      mapMetric: 0,
      tile: 0,
      cell: [1, 5],
      sort: 'orders',
      dir: -1,
      limit: 28,
      limitText: '28',
      limitError: false,
      menu: false,
      exporting: null,
      toast: null,
      toastN: 0,
      tv: false,
      tvPanel: 0,
      tvPaused: false,
      tvSeq: 0,
      tvArmed: -1,
      cross: null,
      focus: null
    };
  }

  /* ---------- the sample data (made up; every figure agrees with the others) ---------- */

  function rnd(n) {
    var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function dayDate(d) {
    return new Date(TODAY.getTime() - d * DAY);
  }
  function iso(d) {
    var t = dayDate(d);
    return (
      t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0')
    );
  }
  // An ISO date back to its day offset (0 = today), or null.
  function offsetOf(text) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text || ''));
    if (!m) return null;
    var t = new Date(+m[1], +m[2] - 1, +m[3]);
    if (t.getMonth() !== +m[2] - 1) return null;
    return Math.round((TODAY.getTime() - t.getTime()) / DAY);
  }
  // One region's day: orders, on-time share and average hours, for a service (index into SERVICES).
  function dayOf(ri, d, svc) {
    var R = REGIONS[ri];
    var date = dayDate(d);
    var wd = WEEKDAY[date.getDay()];
    var trend = 1 + (60 - Math.min(d, 60)) * 0.0025;
    var orders = (DAILY * R[3] * wd * trend * (0.88 + 0.24 * rnd(ri * 977 + d * 31))) / SHARE_SUM;
    // A busy day before the weekend runs late; a few regions have a bad day now and then.
    var rush = date.getDay() === 4 ? 1.12 : 1;
    var spike = rnd(ri * 53 + d * 7) > 0.93 ? 1.35 : 1;
    var hours = R[5] * SERVICE_HOURS[svc] * rush * spike * (0.9 + 0.2 * rnd(ri * 131 + d * 17));
    var ontime = Math.max(
      0.78,
      Math.min(0.995, R[4] - (spike - 1) * 0.12 - (rush - 1) * 0.15 + (rnd(ri * 7 + d * 3) - 0.5) * 0.03)
    );
    return { orders: orders * SERVICES[svc], ontime: ontime, hours: hours };
  }
  // Sum of regions (one, or all) for a day, or for a two-hour slot of a day.
  function total(list, d, svc, slot) {
    var o = 0;
    var on = 0;
    var hrs = 0;
    list.forEach(function (ri) {
      var x = dayOf(ri, d, svc);
      var share = slot == null ? 1 : SLOT[slot] / SLOT_SUM;
      var n = x.orders * share;
      var h = slot == null ? x.hours : x.hours * (0.82 + 0.4 * (SLOT[slot] / 1.5));
      o += n;
      on += n * x.ontime;
      hrs += n * h;
    });
    return { orders: o, ontime: o ? on / o : 0, hours: o ? hrs / o : 0, tickets: o * 0.0016 };
  }
  function regionsOf(S) {
    return S.region
      ? [S.region - 1]
      : REGIONS.map(function (r, i) {
          return i;
        });
  }
  // The period's buckets: two-hour slots of today, or days (oldest first); and the same buckets of the period before.
  function bucketsOf(S) {
    if (S.range === 0) {
      var slots = [];
      for (var s = 0; s < 12; s++) slots.push({ d: 0, slot: s, prevD: 1, empty: s >= NOW_SLOT });
      return slots;
    }
    var from = S.range === 1 ? 6 : S.range === 2 ? 29 : offsetOf(S.from);
    var to = S.range === 3 ? offsetOf(S.to) : 0;
    var n = from - to + 1;
    var out = [];
    for (var d = from; d >= to; d--) out.push({ d: d, slot: null, prevD: d + n, empty: false });
    return out;
  }
  function addUp(rows) {
    var o = 0;
    var on = 0;
    var h = 0;
    rows.forEach(function (x) {
      o += x.orders;
      on += x.orders * x.ontime;
      h += x.orders * x.hours;
    });
    return { orders: o, ontime: o ? on / o : 0, hours: o ? h / o : 0, tickets: o * 0.0016 };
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
    var rtl = ctx.lang === 'ar';
    var style = ctx.chart.style;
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
    function primary(label, k, on) {
      var n = ctx.button(label);
      n.setAttribute('data-k', k);
      keyed[k] = n;
      if (on) n.addEventListener('click', on);
      return n;
    }
    function svg(tag, attrs, cls) {
      var n = document.createElementNS(NS, tag);
      if (cls) n.setAttribute('class', cls);
      Object.keys(attrs || {}).forEach(function (a) {
        n.setAttribute(a, attrs[a]);
      });
      return n;
    }
    function hide(n) {
      n.setAttribute('aria-hidden', 'true');
      return n;
    }
    function int(n) {
      return ctx.num(Math.round(n));
    }
    function pct(x, digits) {
      return ctx.num(x, { style: 'percent', maximumFractionDigits: digits == null ? 1 : digits });
    }
    function hrs(x) {
      return fill(T.hours, { n: ctx.num(x, { maximumFractionDigits: 1 }) });
    }
    function regionName(ri, short) {
      return T.regions[REGIONS[ri][0]][short ? 1 : 0];
    }
    function hourText(h) {
      return ctx.num(h, { minimumIntegerDigits: 2 }) + ':' + ctx.num(0, { minimumIntegerDigits: 2 });
    }
    function dayText(d, withYear) {
      var o = { day: 'numeric', month: 'short' };
      if (withYear) o.year = 'numeric';
      return ctx.date(dayDate(d), o);
    }
    function bucketText(bk) {
      return bk.slot != null ? hourText(bk.slot * 2) : dayText(bk.d);
    }
    function rangeText() {
      if (S.range === 0) return ctx.date(TODAY, { weekday: 'long', day: 'numeric', month: 'long' });
      var list = bucketsOf(S);
      return dayText(list[0].d) + ' – ' + dayText(list[list.length - 1].d, true);
    }
    function panel(title, extra, sub) {
      var p = el('section', 'op-panel');
      var head = el('div', 'op-panel-head');
      var h = el('div');
      h.appendChild(el('h3', null, title));
      if (sub) h.appendChild(el('small', null, sub));
      head.appendChild(h);
      if (extra) head.appendChild(extra);
      p.appendChild(head);
      return p;
    }
    function legend(items) {
      var l = el('div', 'op-legend');
      items.forEach(function (it) {
        var s = el('span');
        var key = hide(el('span', 'op-key'));
        key.setAttribute('data-s', it[0]);
        s.appendChild(key);
        s.appendChild(el('span', null, it[1]));
        l.appendChild(s);
      });
      return l;
    }
    function tipRow(key, name, value) {
      var r = el('span', 'op-tip-row');
      if (key) {
        var k = hide(el('span', 'op-key'));
        k.setAttribute('data-s', key);
        r.appendChild(k);
      }
      r.appendChild(el('span', null, name));
      r.appendChild(el('b', null, value));
      return r;
    }
    // A tooltip over a mark, kept inside its box: placed from the box's start edge, above the mark.
    function place(tip, box, mark) {
      tip.hidden = false;
      var br = box.getBoundingClientRect();
      var mr = mark.getBoundingClientRect();
      var w = tip.offsetWidth;
      var centre = rtl ? br.right - (mr.left + mr.width / 2) : mr.left + mr.width / 2 - br.left;
      var at = Math.max(0, Math.min(br.width - w, centre - w / 2));
      tip.style.insetInlineStart = at + 'px';
      tip.style.insetBlockEnd = Math.max(0, br.bottom - mr.top + 6) + 'px';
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
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(
          box.querySelectorAll('button, input, select, [tabindex="0"]'),
          function (n) {
            return !n.disabled && (n.offsetParent !== null || n.namespaceURI === NS);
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

    /* ---------- the figures as they stand ---------- */

    var regions = regionsOf(S);
    var buckets = bucketsOf(S);
    var cur = buckets.map(function (bk) {
      return bk.empty ? null : total(regions, bk.d, S.service, bk.slot);
    });
    var prev = buckets.map(function (bk) {
      return total(regions, bk.prevD, S.service, bk.slot);
    });
    var shown = cur.filter(Boolean);
    var now = addUp(shown);
    var before = addUp(
      prev.filter(function (x, i) {
        return !!cur[i];
      })
    );
    var perBucketTarget =
      (TARGET_DAY * SERVICES[S.service] * (S.region ? REGIONS[S.region - 1][3] / SHARE_SUM : 1)) /
      (S.range === 0 ? 12 : 1);
    var overs = [];
    cur.forEach(function (x, i) {
      if (x && x.hours > S.limit) overs.push(i);
    });
    // Per region over the period (the map and the table).
    var byRegion = REGIONS.map(function (r, ri) {
      return addUp(
        buckets
          .filter(function (bk) {
            return !bk.empty;
          })
          .map(function (bk) {
            return total([ri], bk.d, S.service, bk.slot);
          })
      );
    });

    function change(a, z) {
      return z ? Math.round(((a - z) / z) * 1000) / 10 : 0;
    }

    /* ---------- the header, the filters, the cards ---------- */

    var app = el('div', 'op-app');
    app.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && S.menu) {
        e.preventDefault();
        ctx.set({ menu: false, focus: 'export' });
      }
    });
    app.addEventListener('click', function (e) {
      if (S.menu && !e.target.closest('[data-pop]')) ctx.set({ menu: false });
    });

    var head = el('header', 'op-head');
    var hl = el('div');
    hl.appendChild(el('h2', null, T.title));
    hl.appendChild(el('p', null, T.lead));
    var meta = el('div', 'op-meta');
    meta.appendChild(ctx.liveMark());
    meta.appendChild(el('span', null, fill(T.updated, { t: ctx.num(14) + ':' + ctx.num(32) })));
    hl.appendChild(meta);
    head.appendChild(hl);
    var actions = el('div', 'op-actions');
    var exWrap = el('div');
    exWrap.setAttribute('data-pop', 'export');
    exWrap.style.position = 'relative';
    var ex = b('op-alt', 'export', S.exporting != null ? U.exporting : U.export, function () {
      if (S.exporting != null) return;
      ctx.set({ menu: !S.menu, focus: S.menu ? null : 'export-0' });
    });
    ex.setAttribute('aria-haspopup', 'menu');
    ex.setAttribute('aria-expanded', String(!!S.menu));
    if (S.exporting != null) ex.setAttribute('aria-busy', 'true');
    exWrap.appendChild(ex);
    if (S.menu) {
      var menu = el('div', 'op-menu');
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', U.export);
      U.exportAs.forEach(function (name, i) {
        var item = b(null, 'export-' + i, name, function () {
          ctx.set({ menu: false, exporting: i, focus: 'export' });
          ctx.later(800, function (s) {
            s.exporting = null;
            s.toastN += 1;
            var id = s.toastN;
            s.toast = { text: fill(U.ready, { f: U.files[i] }), id: id };
            ctx.later(4500, function (s2) {
              if (s2.toast && s2.toast.id === id) s2.toast = null;
            });
          });
        });
        item.setAttribute('role', 'menuitem');
        item.tabIndex = -1;
        menu.appendChild(item);
      });
      menu.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"]'));
        var at = items.indexOf(menu.getRootNode().activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
        } else if (e.key === 'Tab') ctx.set({ menu: false });
      });
      exWrap.appendChild(menu);
    }
    actions.appendChild(exWrap);
    actions.appendChild(
      primary(U.tv, 'tv', function () {
        ctx.set({ tv: true, tvPanel: 0, tvPaused: false, tvSeq: S.tvSeq + 1, menu: false, focus: 'tv-exit' });
      })
    );
    head.appendChild(actions);
    app.appendChild(head);

    // The filters, in one row over the charts.
    var bar = el('section', 'op-filters');
    bar.setAttribute('aria-label', U.filters);
    var rf = el('div', 'op-filter');
    rf.appendChild(el('span', null, T.range.label));
    var seg = el('div', 'op-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', T.range.label);
    T.range.items.forEach(function (name, i) {
      seg.appendChild(
        b(
          null,
          'range-' + i,
          name,
          function () {
            if (i === 3) ctx.set({ draft: { from: S.from, to: S.to }, dateError: false, focus: 'date-from' });
            else ctx.set({ range: i, cross: null });
          },
          { 'aria-pressed': String(S.range === i) }
        )
      );
    });
    rf.appendChild(seg);
    bar.appendChild(rf);
    function picker(k, label, options, selected, pick) {
      var f = ctx.input('select', { label: label, options: options, selected: selected });
      var s = f.querySelector('select');
      s.setAttribute('data-k', k);
      keyed[k] = s;
      s.addEventListener('change', function () {
        pick(s.selectedIndex);
      });
      return f;
    }
    bar.appendChild(
      picker(
        'region',
        T.region,
        [U.all].concat(
          REGIONS.map(function (r, i) {
            return regionName(i);
          })
        ),
        S.region,
        function (i) {
          ctx.set({ region: i, cross: null });
        }
      )
    );
    bar.appendChild(
      picker('service', T.service, T.services, S.service, function (i) {
        ctx.set({ service: i, cross: null });
      })
    );
    var when = el('span', 'op-when', rangeText());
    when.setAttribute('data-k', 'when');
    bar.appendChild(when);
    app.appendChild(bar);

    // The threshold alert: a period past the limit.
    if (overs.length) {
      var worst = overs.reduce(function (a, i) {
        return cur[i].hours > cur[a].hours ? i : a;
      }, overs[0]);
      var kind = overs.length >= 3 || cur[worst].hours > S.limit * 1.15 ? 'danger' : 'warning';
      var al = ctx.alert(
        kind,
        T.alert.title,
        fill(T.alert.body, {
          n: ctx.num(overs.length),
          m: ctx.num(shown.length),
          l: ctx.num(S.limit),
          x: ctx.num(cur[worst].hours, { maximumFractionDigits: 1 }),
          w: bucketText(buckets[worst])
        })
      );
      al.setAttribute('data-k', 'alert');
      al.appendChild(
        b('op-alt', 'alert-show', T.alert.show, function () {
          ctx.set({ cross: { chart: 'line', i: worst }, focus: 'line' });
          ctx.reveal('.op-panel[data-chart="line"]');
        })
      );
      app.appendChild(al);
    }

    // The number cards.
    var spark = function (key) {
      return cur.filter(Boolean).map(function (x) {
        return x[key];
      });
    };
    function cards(cls) {
      var box = el('section', 'hw-kpis' + (cls ? ' ' + cls : ''));
      box.setAttribute('aria-label', T.title);
      box.appendChild(
        ctx.kpi(
          T.kpis[0],
          // The big screen writes the orders short, to be read from across the room.
          cls
            ? ctx.compact(Math.round(now.orders), { notation: 'compact', maximumFractionDigits: 1 })
            : ctx.compact(Math.round(now.orders)),
          change(now.orders, before.orders),
          {
            spark: spark('orders')
          }
        )
      );
      box.appendChild(
        ctx.kpi(T.kpis[1], pct(now.ontime), change(now.ontime, before.ontime), {
          spark: spark('ontime'),
          target: now.ontime / TARGET_SLA,
          targetLabel: fill(T.gauge.target, { p: pct(TARGET_SLA, 0) }) + ': ' + pct(now.ontime)
        })
      );
      box.appendChild(
        ctx.kpi(T.kpis[2], hrs(now.hours), change(now.hours, before.hours), { spark: spark('hours'), inverse: true })
      );
      box.appendChild(
        ctx.kpi(T.kpis[3], ctx.compact(Math.round(now.tickets)), change(now.tickets, before.tickets), {
          spark: spark('tickets'),
          inverse: true
        })
      );
      Array.prototype.forEach.call(box.querySelectorAll('.hw-kpi-delta'), function (d) {
        d.appendChild(hide(el('small', null, ' ' + U.vsPrev)));
        d.appendChild(el('span', 'hw-sr', ' ' + U.vsPrev));
      });
      return box;
    }
    app.appendChild(cards());

    /* ---------- the charts ---------- */

    // A chart's keyboard and pointer: one tab stop, the arrow keys (Home, End) and the pointer pick a mark.
    function scrub(canvas, n, show, label, describe, k) {
      canvas.tabIndex = 0;
      canvas.setAttribute('data-k', k);
      keyed[k] = canvas;
      canvas.setAttribute('role', 'slider');
      canvas.setAttribute('aria-roledescription', U.chart);
      canvas.setAttribute('aria-label', label);
      canvas.setAttribute('aria-valuemin', '1');
      canvas.setAttribute('aria-valuemax', String(n));
      var at = S.cross && S.cross.chart === k ? S.cross.i : null;
      function go(i) {
        at = Math.max(0, Math.min(n - 1, i));
        ctx.keep({ cross: { chart: k, i: at } });
        canvas.setAttribute('aria-valuenow', String(at + 1));
        canvas.setAttribute('aria-valuetext', describe(at));
        show(at);
      }
      function idxAt(x) {
        var r = canvas.getBoundingClientRect();
        var f = rtl ? (r.right - x) / r.width : (x - r.left) / r.width;
        return Math.min(n - 1, Math.max(0, Math.floor(f * n)));
      }
      canvas.addEventListener('pointermove', function (e) {
        go(idxAt(e.clientX));
      });
      canvas.addEventListener('pointerdown', function (e) {
        go(idxAt(e.clientX));
      });
      canvas.addEventListener('pointerleave', function () {
        if (canvas.getRootNode().activeElement !== canvas) show(null);
      });
      canvas.addEventListener('focus', function () {
        go(at == null ? n - 1 : at);
      });
      canvas.addEventListener('blur', function () {
        show(null);
      });
      canvas.addEventListener('keydown', function (e) {
        var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (step) {
          e.preventDefault();
          go((at == null ? n - 1 : at) + step);
        } else if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          go(e.key === 'Home' ? 0 : n - 1);
        }
      });
      if (at != null) canvas.setAttribute('aria-valuetext', describe(Math.min(at, n - 1)));
      return function () {
        return at;
      };
    }
    function niceTop(v) {
      var ex = Math.pow(10, Math.floor(Math.log(Math.max(v, 1)) / Math.LN10));
      var f = v / ex;
      return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * ex;
    }
    function axis(top, write) {
      var y = hide(el('div', 'op-y'));
      [1, 0.75, 0.5, 0.25, 0].forEach(function (f) {
        y.appendChild(el('span', null, write(top * f)));
      });
      return y;
    }
    function times() {
      var x = hide(el('div', 'op-x'));
      var n = buckets.length;
      [0, Math.floor((n - 1) / 2), n - 1].forEach(function (i, j, all) {
        if (j && all[j - 1] === i) return;
        x.appendChild(el('span', null, bucketText(buckets[i])));
      });
      return x;
    }

    // Orders: this period's bars over ghost bars of the period before, the target as a dashed line.
    function compareChart(k) {
      var C = T.compare;
      var p = panel(
        C.title,
        legend([
          ['now', C.keys[0]],
          ['prev', C.keys[1]],
          ['target', C.keys[2]]
        ]),
        rangeText()
      );
      p.setAttribute('data-chart', 'compare');
      var n = buckets.length;
      var vals = cur.map(function (x) {
        return x ? x.orders : 0;
      });
      var pv = prev.map(function (x) {
        return x.orders;
      });
      var top = niceTop(Math.max.apply(null, vals.concat(pv).concat([perBucketTarget])) * 1.08);
      var plot = el('div', 'op-plot');
      plot.appendChild(
        axis(top, function (v) {
          return ctx.compact(Math.round(v), { notation: 'compact', maximumFractionDigits: 1 });
        })
      );
      var canvas = el('div', 'op-canvas');
      var cols = el('div', 'op-cols');
      var colNodes = [];
      var hi = vals.indexOf(Math.max.apply(null, vals));
      var last = -1;
      vals.forEach(function (v, i) {
        if (cur[i]) last = i;
      });
      for (var i = 0; i < n; i++) {
        var col = el('div', 'op-col');
        var g = el('span', 'op-ghost');
        g.style.blockSize = ((pv[i] / top) * 100).toFixed(2) + '%';
        col.appendChild(g);
        if (cur[i]) {
          var bar = el('span', 'op-bar');
          bar.style.blockSize = ((vals[i] / top) * 100).toFixed(2) + '%';
          // Direct labels: the highest and the latest only (never a number on every bar).
          if (style.labels === 'direct' && (i === hi || i === last)) {
            var lab = hide(
              el('b', 'op-val', ctx.compact(Math.round(vals[i]), { notation: 'compact', maximumFractionDigits: 1 }))
            );
            // At the plot's edges the label keeps inside it.
            if (i === 0 || i === n - 1) lab.setAttribute('data-edge', i === 0 ? 'start' : 'end');
            bar.appendChild(lab);
          }
          col.appendChild(bar);
        }
        colNodes.push(col);
        cols.appendChild(col);
      }
      canvas.appendChild(cols);
      var rule = hide(el('span', 'op-rule'));
      rule.setAttribute('data-rule', 'target');
      rule.style.insetBlockEnd = ((perBucketTarget / top) * 100).toFixed(2) + '%';
      rule.appendChild(el('span', null, fill(C.target, { n: ctx.compact(Math.round(perBucketTarget)) })));
      canvas.appendChild(rule);
      var tip = el('div', 'op-tip');
      tip.hidden = true;
      hide(tip);
      canvas.appendChild(tip);
      function describe(j) {
        var t =
          bucketText(buckets[j]) +
          ': ' +
          C.keys[0] +
          ' ' +
          (cur[j] ? int(vals[j]) : '–') +
          ', ' +
          C.keys[1] +
          ' ' +
          int(pv[j]);
        if (cur[j]) t += ', ' + ctx.deltaText(change(vals[j], pv[j])).label;
        return t;
      }
      scrub(
        canvas,
        n,
        function (j) {
          colNodes.forEach(function (c, x) {
            c.setAttribute('data-on', String(x === j));
          });
          if (j == null) {
            tip.hidden = true;
            return;
          }
          tip.textContent = '';
          tip.appendChild(el('strong', null, bucketText(buckets[j])));
          tip.appendChild(tipRow('now', C.keys[0], cur[j] ? int(vals[j]) : '–'));
          tip.appendChild(tipRow('prev', C.keys[1], int(pv[j])));
          tip.appendChild(tipRow('target', C.keys[2], int(perBucketTarget)));
          if (cur[j]) {
            var dt = ctx.deltaText(change(vals[j], pv[j]));
            tip.appendChild(el('span', null, (dt.arrow ? dt.arrow + ' ' : '') + dt.text + ' ' + U.vsPrev));
          }
          place(tip, canvas, colNodes[j]);
        },
        C.title,
        describe,
        k
      );
      plot.appendChild(canvas);
      plot.appendChild(times());
      p.appendChild(plot);
      p.appendChild(el('p', 'op-hint', C.hint));
      return p;
    }

    // The share delivered on time against its target.
    function gauge() {
      var G = T.gauge;
      var p = panel(G.title, null, rangeText());
      var box = el('div', 'op-gauge');
      box.setAttribute('role', 'img');
      box.setAttribute(
        'aria-label',
        G.title + ': ' + pct(now.ontime) + ' · ' + fill(G.target, { p: pct(TARGET_SLA, 0) })
      );
      var s = svg('svg', { viewBox: '0 0 220 124', 'aria-hidden': 'true', focusable: 'false' });
      var path = 'M 22 110 A 88 88 0 0 1 198 110';
      s.appendChild(svg('path', { d: path, pathLength: '100' }, 'op-arc-track'));
      s.appendChild(
        svg(
          'path',
          { d: path, pathLength: '100', 'stroke-dasharray': (now.ontime * 100).toFixed(2) + ' 100' },
          'op-arc'
        )
      );
      var a = Math.PI * (1 - TARGET_SLA);
      s.appendChild(
        svg(
          'line',
          {
            x1: (110 + 70 * Math.cos(a)).toFixed(1),
            y1: (110 - 70 * Math.sin(a)).toFixed(1),
            x2: (110 + 104 * Math.cos(a)).toFixed(1),
            y2: (110 - 104 * Math.sin(a)).toFixed(1)
          },
          'op-tick'
        )
      );
      box.appendChild(s);
      var mid = el('div', 'op-gauge-mid');
      mid.appendChild(el('strong', null, pct(now.ontime)));
      mid.appendChild(el('small', null, fill(G.target, { p: pct(TARGET_SLA, 0) })));
      box.appendChild(mid);
      p.appendChild(box);
      var diff = Math.round((now.ontime - TARGET_SLA) * 1000) / 10;
      var st = el(
        'span',
        'op-standing',
        diff === 0
          ? G.on
          : fill(diff > 0 ? G.above : G.below, { n: ctx.num(Math.abs(diff), { maximumFractionDigits: 1 }) })
      );
      st.setAttribute('data-tone', diff < 0 ? 'below' : 'above');
      p.appendChild(st);
      return p;
    }

    // The regions as hex tiles, roughly where they are; the sequential colours by orders or by on time.
    function hexMap(k) {
      var M = T.map;
      var metricSeg = el('div', 'op-seg');
      metricSeg.setAttribute('role', 'group');
      metricSeg.setAttribute('aria-label', M.title);
      M.metrics.forEach(function (name, i) {
        metricSeg.appendChild(
          b(
            null,
            k + '-metric-' + i,
            name,
            function () {
              ctx.set({ mapMetric: i });
            },
            { 'aria-pressed': String(S.mapMetric === i) }
          )
        );
      });
      var p = panel(M.title, metricSeg, rangeText());
      var values = byRegion.map(function (x) {
        return S.mapMetric === 0 ? x.orders : x.ontime;
      });
      var lo = Math.min.apply(null, values);
      var hi = Math.max.apply(null, values);
      function step(v) {
        return hi === lo ? 3 : Math.min(5, 1 + Math.floor(((v - lo) / (hi - lo)) * 5));
      }
      function valueText(v) {
        return S.mapMetric === 0 ? int(v) : pct(v);
      }
      var box = el('div', 'op-map');
      var s = svg('svg', { viewBox: '0 0 264 268', role: 'group', 'aria-label': M.label });
      // The map keeps its geography in both directions.
      s.setAttribute('direction', 'ltr');
      var R = 30;
      var tiles = [];
      var order = REGIONS.map(function (r, i) {
        return i;
      }).sort(function (a, z) {
        return REGIONS[a][2] - REGIONS[z][2] || REGIONS[a][1] - REGIONS[z][1];
      });
      var active = S.region ? S.region - 1 : order[Math.min(S.tile, order.length - 1)];
      var tip = el('div', 'op-tip');
      tip.hidden = true;
      hide(tip);
      tip.setAttribute('dir', rtl ? 'rtl' : 'ltr');
      function showTip(ri, node) {
        if (ri == null) {
          tip.hidden = true;
          return;
        }
        var x = byRegion[ri];
        tip.textContent = '';
        tip.appendChild(el('strong', null, regionName(ri)));
        tip.appendChild(tipRow(null, T.tooltips.orders, int(x.orders)));
        tip.appendChild(tipRow(null, T.tooltips.ontime, pct(x.ontime)));
        tip.appendChild(tipRow(null, T.tooltips.hours, hrs(x.hours)));
        place(tip, box, node);
      }
      order.forEach(function (ri) {
        var r = REGIONS[ri];
        var cx = 34 + r[1] * 56;
        var cy = 36 + r[2] * 49;
        var pts = [];
        for (var a = 0; a < 6; a++) {
          var ang = (Math.PI / 180) * (60 * a - 90);
          pts.push((cx + R * Math.cos(ang)).toFixed(1) + ',' + (cy + R * Math.sin(ang)).toFixed(1));
        }
        var g = svg(
          'g',
          { role: 'button', 'data-k': k + '-tile-' + r[0], 'data-step': String(step(values[ri])) },
          'op-tile'
        );
        g.setAttribute('tabindex', ri === active ? '0' : '-1');
        g.setAttribute('aria-pressed', String(S.region === ri + 1));
        g.setAttribute(
          'aria-label',
          regionName(ri) +
            ': ' +
            T.tooltips.orders +
            ' ' +
            int(byRegion[ri].orders) +
            ', ' +
            T.tooltips.ontime +
            ' ' +
            pct(byRegion[ri].ontime) +
            ', ' +
            T.tooltips.hours +
            ' ' +
            hrs(byRegion[ri].hours)
        );
        keyed[k + '-tile-' + r[0]] = g;
        g.appendChild(svg('polygon', { points: pts.join(' ') }));
        var words = regionName(ri, true);
        var t = svg('text', { x: cx.toFixed(1), y: (cy + 3.5).toFixed(1) });
        t.textContent = words;
        g.appendChild(t);
        function pick() {
          ctx.set({
            region: S.region === ri + 1 ? 0 : ri + 1,
            tile: order.indexOf(ri),
            focus: k + '-tile-' + r[0],
            cross: null
          });
        }
        g.addEventListener('click', pick);
        g.addEventListener('pointerenter', function () {
          showTip(ri, g);
        });
        g.addEventListener('pointerleave', function () {
          if (g.getRootNode().activeElement !== g) showTip(null);
        });
        g.addEventListener('focus', function () {
          showTip(ri, g);
        });
        g.addEventListener('blur', function () {
          showTip(null);
        });
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
            return;
          }
          var move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (e.key === 'Home' || e.key === 'End') move = 0;
          if (move == null) return;
          e.preventDefault();
          var at = order.indexOf(ri);
          var next =
            e.key === 'Home' ? 0 : e.key === 'End' ? order.length - 1 : (at + move + order.length) % order.length;
          var to = tiles[next];
          g.setAttribute('tabindex', '-1');
          to.setAttribute('tabindex', '0');
          ctx.keep({ tile: next });
          to.focus();
        });
        tiles.push(g);
        s.appendChild(g);
      });
      box.appendChild(s);
      box.appendChild(tip);
      p.appendChild(box);
      var scale = el('div', 'op-scale');
      scale.appendChild(el('span', null, S.mapMetric === 0 ? int(lo) : pct(lo)));
      var steps = hide(el('span', 'op-steps'));
      for (var i = 1; i <= 5; i++) steps.appendChild(el('span', 'op-seq-' + i));
      scale.appendChild(steps);
      scale.appendChild(el('span', null, S.mapMetric === 0 ? int(hi) : pct(hi)));
      scale.setAttribute('aria-label', M.metrics[S.mapMetric] + ': ' + valueText(lo) + ' – ' + valueText(hi));
      scale.setAttribute('role', 'img');
      p.appendChild(scale);
      p.appendChild(el('p', 'op-hint', M.pick));
      return p;
    }

    // Orders by weekday and hour over the last four weeks: a grid, one tab stop, the arrow keys move.
    function heatmap(k) {
      var Hm = T.heat;
      var p = panel(Hm.title, null, Hm.sub);
      var grid = el('div', 'op-heat');
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', Hm.label);
      var cells = [];
      var vals = [];
      for (var wd = 0; wd < 7; wd++) {
        vals.push([]);
        for (var sl = 0; sl < 12; sl++) {
          var sum = 0;
          for (var d = 1; d <= 28; d++) if (dayDate(d).getDay() === wd) sum += total(regions, d, S.service, sl).orders;
          vals[wd].push(sum / 4);
        }
      }
      var flat = [].concat.apply([], vals);
      var lo = Math.min.apply(null, flat);
      var hi = Math.max.apply(null, flat);
      var tip = el('div', 'op-tip');
      tip.hidden = true;
      hide(tip);
      var hours = hide(el('div', 'op-heat-hours'));
      hours.appendChild(el('span'));
      for (var h = 0; h < 12; h++) hours.appendChild(el('span', null, ctx.num(h * 2, { minimumIntegerDigits: 2 })));
      grid.appendChild(hours);
      var at = [Math.min(6, S.cell[0]), Math.min(11, S.cell[1])];
      function show(r, c) {
        if (r == null) {
          tip.hidden = true;
          return;
        }
        tip.textContent = '';
        tip.appendChild(
          el('strong', null, Hm.days[r] + ' · ' + hourText(c * 2) + ' – ' + hourText(c * 2 + 2 === 24 ? 0 : c * 2 + 2))
        );
        tip.appendChild(tipRow(null, T.tooltips.orders, int(vals[r][c])));
        place(tip, grid, cells[r][c]);
      }
      vals.forEach(function (row, r) {
        var tr = el('div');
        tr.setAttribute('role', 'row');
        tr.appendChild(el('span', 'op-heat-day', Hm.days[r]));
        cells.push([]);
        row.forEach(function (v, c) {
          var cell = el(
            'span',
            'op-cell op-seq-' + (hi === lo ? 3 : Math.min(5, 1 + Math.floor(((v - lo) / (hi - lo)) * 5)))
          );
          cell.setAttribute('role', 'gridcell');
          cell.setAttribute('aria-label', Hm.days[r] + ' ' + hourText(c * 2) + ': ' + int(v));
          cell.tabIndex = r === at[0] && c === at[1] ? 0 : -1;
          if (r === at[0] && c === at[1]) {
            cell.setAttribute('data-k', k);
            keyed[k] = cell;
          }
          cell.addEventListener('pointerenter', function () {
            show(r, c);
          });
          cell.addEventListener('pointerleave', function () {
            show(null);
          });
          cell.addEventListener('focus', function () {
            show(r, c);
          });
          cell.addEventListener('blur', function () {
            show(null);
          });
          cell.addEventListener('keydown', function (e) {
            var dr = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
            var dc = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key] || 0;
            if (e.key === 'Home') dc = -c;
            if (e.key === 'End') dc = 11 - c;
            if (!dr && !dc) return;
            e.preventDefault();
            var nr = Math.max(0, Math.min(6, r + dr));
            var nc = Math.max(0, Math.min(11, c + dc));
            var to = cells[nr][nc];
            cell.tabIndex = -1;
            cell.removeAttribute('data-k');
            to.tabIndex = 0;
            to.setAttribute('data-k', k);
            ctx.keep({ cell: [nr, nc] });
            to.focus();
          });
          cells[r].push(cell);
          tr.appendChild(cell);
        });
        grid.appendChild(tr);
      });
      grid.appendChild(tip);
      p.appendChild(grid);
      var scale = el('div', 'op-scale');
      scale.appendChild(el('span', null, int(lo)));
      var steps = hide(el('span', 'op-steps'));
      for (var i = 1; i <= 5; i++) steps.appendChild(el('span', 'op-seq-' + i));
      scale.appendChild(steps);
      scale.appendChild(el('span', null, int(hi)));
      scale.setAttribute('role', 'img');
      scale.setAttribute('aria-label', T.tooltips.orders + ': ' + int(lo) + ' – ' + int(hi));
      p.appendChild(scale);
      return p;
    }

    // Average delivery time against the alert limit the user sets: the points past it are marked.
    function lineChart(k) {
      var L = T.line;
      var lim = el('div', 'op-limit');
      var f = ctx.input('text', { label: L.limit, value: S.limitText });
      var inp = f.querySelector('input');
      inp.setAttribute('data-k', 'limit');
      inp.setAttribute('inputmode', 'numeric');
      inp.setAttribute('dir', 'ltr');
      inp.setAttribute('autocomplete', 'off');
      keyed.limit = inp;
      if (S.limitError) {
        inp.setAttribute('aria-invalid', 'true');
        inp.setAttribute('aria-describedby', 'op-limit-error');
      }
      inp.addEventListener('input', function () {
        var raw = inp.value;
        var v = Number(
          raw.replace(/[٠-٩]/g, function (c) {
            return String(c.charCodeAt(0) - 0x0660);
          })
        );
        if (raw.trim() && isFinite(v) && v >= 6 && v <= 96)
          ctx.set({ limit: Math.round(v), limitText: raw, limitError: false });
        else ctx.set({ limitText: raw, limitError: true });
      });
      lim.appendChild(f);
      var p = panel(L.title, lim, rangeText());
      p.setAttribute('data-chart', 'line');
      if (S.limitError) {
        var er = el('span', 'op-error', L.bad);
        er.id = 'op-limit-error';
        p.appendChild(er);
      }
      p.appendChild(
        legend([
          ['line', L.title],
          ['limit', fill(L.limitLine, { n: ctx.num(S.limit) })]
        ])
      );
      var n = buckets.length;
      var vals = cur.map(function (x) {
        return x ? x.hours : null;
      });
      var top = Math.max(
        12,
        Math.ceil(
          (Math.max.apply(
            null,
            vals
              .filter(function (v) {
                return v != null;
              })
              .concat([S.limit])
          ) *
            1.15) /
            6
        ) * 6
      );
      var plot = el('div', 'op-plot');
      plot.appendChild(
        axis(top, function (v) {
          return ctx.num(Math.round(v));
        })
      );
      var canvas = el('div', 'op-canvas');
      var s = svg(
        'svg',
        { viewBox: '0 0 1000 300', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
        'op-svg'
      );
      var X = function (i) {
        return ((i + 0.5) / n) * 1000;
      };
      var Y = function (v) {
        return 300 - (v / top) * 300;
      };
      var pts = [];
      vals.forEach(function (v, i) {
        if (v != null) pts.push([X(i), Y(v)]);
      });
      var d = ctx.chartPath(pts);
      if (pts.length) {
        s.appendChild(
          svg(
            'path',
            { d: d + ' L' + pts[pts.length - 1][0].toFixed(2) + ' 300 L' + pts[0][0].toFixed(2) + ' 300 Z' },
            'op-area'
          )
        );
        s.appendChild(svg('path', { d: d }, 'op-line'));
      }
      canvas.appendChild(s);
      var rule = hide(el('span', 'op-rule'));
      rule.setAttribute('data-rule', 'limit');
      rule.style.insetBlockEnd = ((S.limit / top) * 100).toFixed(2) + '%';
      rule.appendChild(el('span', null, fill(L.limitLine, { n: ctx.num(S.limit) })));
      canvas.appendChild(rule);
      var cols = el('div', 'op-cols');
      var colNodes = [];
      var dots = [];
      vals.forEach(function (v, i) {
        var col = el('div', 'op-col');
        if (v != null) {
          var dot = hide(el('span', 'op-dot'));
          dot.style.insetBlockStart = ((Y(v) / 300) * 100).toFixed(2) + '%';
          if (v > S.limit) dot.setAttribute('data-over', 'true');
          col.appendChild(dot);
          dots.push(dot);
          // Direct labels: the latest value at the line's end.
          if (style.labels === 'direct' && i === pts.length - 1) {
            var lab = hide(el('b', 'op-val', ctx.num(v, { maximumFractionDigits: 1 })));
            lab.style.insetBlockEnd = (100 - (Y(v) / 300) * 100 + 3).toFixed(2) + '%';
            if (i === n - 1) lab.setAttribute('data-edge', 'end');
            col.appendChild(lab);
          }
        } else dots.push(null);
        colNodes.push(col);
        cols.appendChild(col);
      });
      canvas.appendChild(cols);
      var tip = el('div', 'op-tip');
      tip.hidden = true;
      hide(tip);
      canvas.appendChild(tip);
      function describe(j) {
        if (vals[j] == null) return bucketText(buckets[j]) + ': –';
        return bucketText(buckets[j]) + ': ' + hrs(vals[j]) + (vals[j] > S.limit ? ' (' + L.over + ')' : '');
      }
      scrub(
        canvas,
        n,
        function (j) {
          colNodes.forEach(function (c, x) {
            c.setAttribute('data-on', String(x === j));
          });
          if (j == null) {
            tip.hidden = true;
            return;
          }
          tip.textContent = '';
          tip.appendChild(el('strong', null, bucketText(buckets[j])));
          tip.appendChild(tipRow('line', L.title, vals[j] == null ? '–' : hrs(vals[j])));
          tip.appendChild(
            tipRow(
              'limit',
              fill(L.limitLine, { n: ctx.num(S.limit) }),
              vals[j] != null && vals[j] > S.limit ? L.over : ''
            )
          );
          place(tip, canvas, dots[j] || colNodes[j]);
        },
        L.title,
        describe,
        k
      );
      plot.appendChild(canvas);
      plot.appendChild(times());
      p.appendChild(plot);
      return p;
    }

    // The regions, sortable, under a header that stays while the rows scroll.
    function table() {
      var Tb = T.table;
      var p = panel(Tb.title, null, rangeText());
      var box = el('div', 'op-tablebox');
      box.setAttribute('data-scroll', 'regions');
      box.tabIndex = 0;
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', Tb.title);
      var t = el('table', 'op-table');
      var cols = ['name', 'orders', 'ontime', 'hours', 'tickets', 'state'];
      function stateOf(x) {
        return x.ontime >= TARGET_SLA && x.hours <= S.limit ? 0 : x.ontime < 0.92 || x.hours > S.limit * 1.15 ? 2 : 1;
      }
      var rows = REGIONS.map(function (r, ri) {
        var x = byRegion[ri];
        return {
          ri: ri,
          name: regionName(ri),
          orders: x.orders,
          ontime: x.ontime,
          hours: x.hours,
          tickets: x.tickets,
          state: stateOf(x)
        };
      });
      rows.sort(function (a, z) {
        var k = S.sort;
        var c = k === 'name' ? a.name.localeCompare(z.name, ctx.lang) : a[k] - z[k];
        return c * S.dir;
      });
      var thead = el('thead');
      var hr = el('tr');
      cols.forEach(function (c, i) {
        var th = el('th');
        th.setAttribute('scope', 'col');
        if (S.sort === c) th.setAttribute('aria-sort', S.dir > 0 ? 'ascending' : 'descending');
        var kb = b(null, 'sort-' + c, null, function () {
          ctx.set({ sort: c, dir: S.sort === c ? -S.dir : c === 'name' ? 1 : -1, focus: 'sort-' + c });
        });
        kb.appendChild(el('span', null, Tb.cols[i]));
        kb.appendChild(hide(el('span', 'op-sort', S.sort === c ? (S.dir > 0 ? '▲' : '▼') : '')));
        kb.setAttribute('aria-label', fill(Tb.sortBy, { c: Tb.cols[i] }));
        th.appendChild(kb);
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      t.appendChild(thead);
      var tb = el('tbody');
      rows.forEach(function (r) {
        var tr = el('tr');
        tr.setAttribute('data-row', REGIONS[r.ri][0]);
        if (S.region === r.ri + 1) tr.setAttribute('data-on', 'true');
        var th = el('td', null, r.name);
        tr.appendChild(th);
        tr.appendChild(el('td', null, int(r.orders)));
        tr.appendChild(el('td', null, pct(r.ontime)));
        tr.appendChild(el('td', null, hrs(r.hours)));
        tr.appendChild(el('td', null, int(r.tickets)));
        var pill = el('span', 'op-pill', Tb.states[r.state]);
        pill.setAttribute('data-tone', String(r.state));
        var td = el('td');
        td.appendChild(pill);
        tr.appendChild(td);
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      box.appendChild(t);
      p.appendChild(box);
      return p;
    }

    var row1 = el('div', 'op-grid');
    row1.appendChild(compareChart('compare'));
    row1.appendChild(gauge());
    app.appendChild(row1);
    var row2 = el('div', 'op-grid');
    row2.setAttribute('data-even', 'true');
    row2.appendChild(hexMap('map'));
    row2.appendChild(heatmap('heat'));
    app.appendChild(row2);
    app.appendChild(lineChart('line'));
    app.appendChild(table());

    /* ---------- the layer: the custom period, the TV mode, toasts ---------- */

    if (S.draft) {
      app.setAttribute('inert', '');
      var R = T.range.custom;
      var veil = el('div', 'op-veil');
      veil.addEventListener('click', function (e) {
        if (e.target === veil) ctx.set({ draft: null, dateError: false, focus: 'range-3' });
      });
      var dlg = el('div', 'op-dialog');
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-labelledby', 'op-dlg-title');
      var h3 = el('h3', null, R[0]);
      h3.id = 'op-dlg-title';
      dlg.appendChild(h3);
      dlg.appendChild(el('p', null, fill(R[3], { a: dayText(89, true), b: dayText(0, true) })));
      var dates = el('div', 'op-dates');
      ['from', 'to'].forEach(function (which, i) {
        var f = ctx.input('text', { label: R[1 + i], type: 'date', value: S.draft[which] });
        var inp = f.querySelector('input');
        inp.setAttribute('data-k', 'date-' + which);
        inp.min = iso(89);
        inp.max = iso(0);
        keyed['date-' + which] = inp;
        inp.addEventListener('input', function () {
          ctx.keep(function (s) {
            s.draft[which] = inp.value;
          });
        });
        dates.appendChild(f);
      });
      dlg.appendChild(dates);
      if (S.dateError) {
        var de = el('p', 'op-error', T.range.bad);
        de.setAttribute('role', 'alert');
        dlg.appendChild(de);
      }
      var dk = el('div', 'op-dialog-keys');
      dk.appendChild(
        b('op-alt', 'date-cancel', U.cancel, function () {
          ctx.set({ draft: null, dateError: false, focus: 'range-3' });
        })
      );
      dk.appendChild(
        primary(U.apply, 'date-apply', function () {
          var a = offsetOf(S.draft.from);
          var z = offsetOf(S.draft.to);
          if (a == null || z == null || a < z || a > 89 || z < 0 || a - z > 30)
            return ctx.set({ dateError: true, focus: 'date-from' });
          ctx.set({
            range: 3,
            from: S.draft.from,
            to: S.draft.to,
            draft: null,
            dateError: false,
            cross: null,
            focus: 'range-3'
          });
        })
      );
      dlg.appendChild(dk);
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          ctx.set({ draft: null, dateError: false, focus: 'range-3' });
        }
      });
      trap(dlg);
      veil.appendChild(dlg);
      ctx.layer.appendChild(veil);
    }

    if (S.tv) {
      app.setAttribute('inert', '');
      // The turn: one timer for each panel shown, re-armed when the user picks, pauses or plays.
      if (!S.tvPaused && ctx.live && S.tvArmed !== S.tvSeq) {
        var seq = S.tvSeq;
        ctx.keep({ tvArmed: seq });
        ctx.later(ROTATE, function (s) {
          if (s.tv && !s.tvPaused && s.tvSeq === seq) {
            s.tvPanel = (s.tvPanel + 1) % 3;
            s.tvSeq = seq + 1;
          }
        });
      }
      var tv = el('div', 'op-tv');
      tv.setAttribute('role', 'dialog');
      tv.setAttribute('aria-modal', 'true');
      tv.setAttribute('aria-label', U.tv + ' · ' + T.title);
      tv.setAttribute('data-k', 'tv-box');
      var th = el('div', 'op-tv-head');
      var tt = el('div');
      tt.appendChild(el('h2', null, T.title));
      var tm = el('div', 'op-meta');
      tm.appendChild(ctx.liveMark());
      tm.appendChild(el('span', null, rangeText()));
      tt.appendChild(tm);
      th.appendChild(tt);
      var tk = el('div', 'op-tv-keys');
      tk.appendChild(
        b('op-alt', 'tv-pause', S.tvPaused ? U.tvPlay : U.tvPause, function () {
          ctx.set({ tvPaused: !S.tvPaused, tvSeq: S.tvSeq + 1, focus: 'tv-pause' });
        })
      );
      tk.appendChild(
        primary(U.tvExit, 'tv-exit', function () {
          ctx.set({ tv: false, focus: 'tv' });
        })
      );
      th.appendChild(tk);
      tv.appendChild(th);
      tv.appendChild(cards('op-tv-kpis'));
      var stage = el('div', 'op-tv-stage');
      stage.setAttribute('role', 'tabpanel');
      stage.id = 'op-tv-panel';
      stage.setAttribute('aria-live', S.tvPaused ? 'off' : 'polite');
      var names = [T.compare.title, T.map.title, T.heat.title];
      stage.appendChild([compareChart, hexMap, heatmap][S.tvPanel]('tv-' + ['compare', 'map', 'heat'][S.tvPanel]));
      tv.appendChild(stage);
      var foot = el('div', 'op-tv-foot');
      var dots = el('div', 'op-dots');
      dots.setAttribute('role', 'tablist');
      dots.setAttribute('aria-label', U.tvPanels);
      names.forEach(function (name, i) {
        var d = b(null, 'tv-dot-' + i, name, function () {
          ctx.set({ tvPanel: i, tvSeq: S.tvSeq + 1, focus: 'tv-dot-' + i });
        });
        d.setAttribute('role', 'tab');
        d.setAttribute('aria-selected', String(S.tvPanel === i));
        d.setAttribute('aria-controls', 'op-tv-panel');
        dots.appendChild(d);
      });
      foot.appendChild(dots);
      foot.appendChild(el('span', null, U.tvHint));
      tv.appendChild(foot);
      tv.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          ctx.set({ tv: false, focus: 'tv' });
        }
      });
      trap(tv);
      ctx.layer.appendChild(tv);
    }

    if (S.toast) {
      var tw = el('div', 'op-toasts');
      tw.appendChild(ctx.alert('toast', S.toast.text));
      ctx.layer.appendChild(tw);
    }

    focusLater();
    return app;
  }

  // The «Screens» panel (the order delivery blueprint's operations dashboard, blueprints/delivery.js): the dashboard
  // as the user left it (period, region, service, sort and limit stay), with nothing over it: no menu, dialog, toast
  // or big-screen mode. Returns false for a screen this example does not draw.
  function visit(s, screen) {
    if (screen !== 'operations') return false;
    s.menu = false;
    s.draft = null;
    s.dateError = false;
    s.toast = null;
    s.tv = false;
    s.tvPaused = false;
    s.cross = null;
    s.focus = null;
    return true;
  }

  H.scenes.operations = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
