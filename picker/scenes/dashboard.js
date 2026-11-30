/*
 * Preview scene: a dashboard (task 2.7, R-028; made complete on the owner's request, 2026-11-30: «the example of
 * each project type shows as much as possible of what the user may use»). Browser: window.Hawiya.scenes.dashboard.
 *
 * A side menu in sections with counts and the signed-in user; a top bar with search, alerts and the account; the
 * page path; the title with a period switch, an export key and the main action; a warning; four numbers with their
 * change and a small trend; a chart by month with its legend; a ring of shares; the orders table with tabs, a
 * selected row, people, amounts, states and paging; monthly goals; the latest activity; and a confirmation toast.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties,
 * only the identity's CSS variables. Numbers and dates use ctx.num (the identity's digits in Arabic) and tabular
 * figures. The columns give way on a narrow preview (container queries on .scene).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      sections: [
        [
          'الرئيسية',
          [
            ['home', 'نظرة عامة', 0],
            ['check', 'الطلبات', 12],
            ['user', 'العملاء', 0],
            ['clock', 'التقارير', 0]
          ]
        ],
        [
          'الإدارة',
          [
            ['bell', 'التنبيهات', 3],
            ['settings', 'الإعدادات', 0]
          ]
        ]
      ],
      user: ['سارة أحمد', 'مديرة المبيعات', 'س'],
      search: 'ابحث عن طلب أو عميل',
      keys: 'Ctrl K',
      crumbs: ['الرئيسية', 'نظرة عامة'],
      title: 'نظرة عامة',
      updated: 'آخر تحديث قبل 5 دقائق',
      range: ['اليوم', 'الأسبوع', 'الشهر'],
      export: 'تصدير',
      action: 'تقرير جديد',
      alert: ['اشتراكك ينتهي بعد 5 أيام، وستتوقف التقارير التلقائية.', 'جدّد الآن'],
      kpis: [
        ['الإيرادات (ريال)', 48250, 0.125, [4, 6, 5, 7, 6, 8, 9]],
        ['الطلبات', 1284, 0.081, [5, 5, 6, 6, 7, 7, 8]],
        ['العملاء الجدد', 312, -0.032, [8, 7, 7, 6, 7, 6, 5]],
        ['متوسط الطلب (ريال)', 186, 0.04, [5, 6, 6, 5, 6, 7, 7]]
      ],
      vsLast: 'عن الشهر الماضي',
      chart: {
        title: 'الإيرادات حسب الشهر',
        legend: ['هذا العام', 'العام الماضي'],
        months: ['يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
        values: [
          [32, 41, 38, 52, 48, 60],
          [28, 30, 35, 37, 40, 45]
        ],
        axis: [60, 30, 0],
        unit: 'ألف'
      },
      ring: {
        title: 'مصادر الطلبات',
        count: 1284,
        total: 'طلب',
        parts: [
          ['الموقع', 0.62],
          ['التطبيق', 0.26],
          ['المتاجر', 0.12]
        ]
      },
      table: {
        title: 'آخر الطلبات',
        tabs: [
          ['الكل', 128],
          ['مكتملة', 96],
          ['قيد التنفيذ', 24],
          ['ملغاة', 8]
        ],
        filter: 'تصفية',
        head: ['الطلب', 'العميل', 'التاريخ', 'المبلغ', 'الحالة'],
        month: 'نوفمبر',
        rows: [
          ['1042', 'سارة أحمد', 'س', 28, 320, 'success', 'مكتمل'],
          ['1041', 'خالد العتيبي', 'خ', 28, 1150, 'warning', 'قيد التنفيذ'],
          ['1040', 'منى سالم', 'م', 27, 85, 'danger', 'ملغى'],
          ['1039', 'فهد الدوسري', 'ف', 27, 640, 'success', 'مكتمل'],
          ['1038', 'نورة القحطاني', 'ن', 26, 210, 'info', 'جديد']
        ],
        pager: ['من', 'السابق', 'التالي']
      },
      goals: {
        title: 'أهداف الشهر',
        items: [
          ['المبيعات', 0.72],
          ['عملاء جدد', 0.45],
          ['رضا العملاء', 0.91]
        ]
      },
      activity: {
        title: 'آخر النشاطات',
        all: 'عرض الكل',
        items: [
          ['خ', 'خالد العتيبي', 'أضاف طلبًا جديدًا', 'قبل 5 دقائق'],
          ['م', 'منى سالم', 'ألغت الطلب 1040', 'قبل ساعة'],
          ['ف', 'فهد الدوسري', 'دفع فاتورة الشهر', 'أمس']
        ]
      },
      toast: ['حُفظ التقرير في ملفاتك', 'تراجع']
    },
    en: {
      sections: [
        [
          'Main',
          [
            ['home', 'Overview', 0],
            ['check', 'Orders', 12],
            ['user', 'Customers', 0],
            ['clock', 'Reports', 0]
          ]
        ],
        [
          'Manage',
          [
            ['bell', 'Alerts', 3],
            ['settings', 'Settings', 0]
          ]
        ]
      ],
      user: ['Sara Ahmed', 'Sales manager', 'S'],
      search: 'Search orders or customers',
      keys: 'Ctrl K',
      crumbs: ['Home', 'Overview'],
      title: 'Overview',
      updated: 'Updated 5 minutes ago',
      range: ['Today', 'Week', 'Month'],
      export: 'Export',
      action: 'New report',
      alert: ['Your plan ends in 5 days, and automatic reports will stop.', 'Renew now'],
      kpis: [
        ['Revenue (SAR)', 48250, 0.125, [4, 6, 5, 7, 6, 8, 9]],
        ['Orders', 1284, 0.081, [5, 5, 6, 6, 7, 7, 8]],
        ['New customers', 312, -0.032, [8, 7, 7, 6, 7, 6, 5]],
        ['Average order (SAR)', 186, 0.04, [5, 6, 6, 5, 6, 7, 7]]
      ],
      vsLast: 'vs last month',
      chart: {
        title: 'Revenue by month',
        legend: ['This year', 'Last year'],
        months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        values: [
          [32, 41, 38, 52, 48, 60],
          [28, 30, 35, 37, 40, 45]
        ],
        axis: [60, 30, 0],
        unit: 'k'
      },
      ring: {
        title: 'Where orders come from',
        count: 1284,
        total: 'orders',
        parts: [
          ['Website', 0.62],
          ['App', 0.26],
          ['Stores', 0.12]
        ]
      },
      table: {
        title: 'Latest orders',
        tabs: [
          ['All', 128],
          ['Completed', 96],
          ['In progress', 24],
          ['Cancelled', 8]
        ],
        filter: 'Filter',
        head: ['Order', 'Customer', 'Date', 'Amount', 'Status'],
        month: 'Nov',
        rows: [
          ['1042', 'Sara Ahmed', 'S', 28, 320, 'success', 'Completed'],
          ['1041', 'Khalid Alotaibi', 'K', 28, 1150, 'warning', 'In progress'],
          ['1040', 'Mona Salem', 'M', 27, 85, 'danger', 'Cancelled'],
          ['1039', 'Fahad Aldosari', 'F', 27, 640, 'success', 'Completed'],
          ['1038', 'Noura Alqahtani', 'N', 26, 210, 'info', 'New']
        ],
        pager: ['of', 'Previous', 'Next']
      },
      goals: {
        title: 'Goals this month',
        items: [
          ['Sales', 0.72],
          ['New customers', 0.45],
          ['Customer satisfaction', 0.91]
        ]
      },
      activity: {
        title: 'Latest activity',
        all: 'See all',
        items: [
          ['K', 'Khalid Alotaibi', 'added a new order', '5 minutes ago'],
          ['M', 'Mona Salem', 'cancelled order 1040', 'An hour ago'],
          ['F', 'Fahad Aldosari', "paid this month's invoice", 'Yesterday']
        ]
      },
      toast: ['The report was saved to your files', 'Undo']
    }
  };

  var CSS = [
    '.sc-dash { display: grid; grid-template-columns: 12rem minmax(0, 1fr); min-block-size: 40rem; }',
    // The side menu.
    '.sc-side { display: grid; grid-template-rows: auto 1fr auto; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); min-inline-size: 0; }',
    '.sc-brand { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.sc-brand .sc-menu { display: none; margin-inline-start: auto; }',
    '.sc-mark { flex: none; inline-size: 1.1em; block-size: 1.1em; border-radius: var(--radius-sm); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sc-groups { display: grid; align-content: start; gap: var(--space-4); }',
    '.sc-group { display: grid; gap: 2px; }',
    '.sc-group > small { padding-inline: var(--space-2); margin-block-end: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-item { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); text-decoration: none; }',
    '.sc-item > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-item[data-on="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.sc-count { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.sc-me { display: flex; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-me span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-me small { color: var(--color-muted-text); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2em; block-size: 2em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    // The main column.
    '.sc-main { display: grid; align-content: start; gap: var(--space-5); padding: var(--space-5); min-inline-size: 0; }',
    '.sc-bar-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.sc-search { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; max-inline-size: 24rem; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-search > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-size: var(--sc-small); white-space: nowrap; }',
    '.sc-tools { display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.sc-iconbtn { position: relative; display: grid; place-items: center; inline-size: 2.25rem; block-size: 2.25rem; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-dot { position: absolute; inset-block-start: 5px; inset-inline-end: 5px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-danger); border: 2px solid var(--color-background); }',
    '.sc-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-crumbs span:last-child { color: var(--color-on-surface); font-weight: 700; }',
    '.sc-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.sc-top h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; }',
    '.sc-top small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-top-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-seg { display: inline-flex; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-seg span { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-seg span[data-on="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); line-height: 1.3; }',
    '.sc-alert { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); font-size: var(--sc-small); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-warning) 45%, var(--color-background)); border-radius: var(--radius-md); }',
    '.sc-alert > .hw-icon { color: var(--color-warning); }',
    '.sc-alert > span:nth-child(2) { flex: 1 1 14rem; }',
    '.sc-alert u { color: var(--color-on-surface); font-weight: 700; text-underline-offset: 3px; }',
    // The numbers.
    '.sc-kpis { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.sc-kpi { display: grid; gap: var(--space-1); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }',
    '.sc-kpi > span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-kpi strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.2; font-variant-numeric: tabular-nums; }',
    '.sc-kpi-foot { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-2); }',
    '.sc-delta { display: inline-flex; align-items: center; gap: 2px; font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.sc-delta[data-tone="up"] { color: var(--color-success); }',
    '.sc-delta[data-tone="down"] { color: var(--color-danger); }',
    '.sc-delta small { color: var(--color-muted-text); font-weight: 400; }',
    '.sc-spark { display: flex; align-items: end; gap: 2px; block-size: 1.6rem; }',
    '.sc-spark span { inline-size: 4px; border-radius: 2px; background: color-mix(in srgb, var(--color-primary) 45%, var(--color-background)); }',
    '.sc-spark span:last-child { background: var(--color-primary); }',
    // The panels: chart, ring, table, goals, activity.
    '.sc-pair { display: grid; gap: var(--space-4); grid-template-columns: minmax(0, 1fr); }',
    '.sc-panel { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); min-inline-size: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.sc-panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.sc-panel h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-legend > span, .sc-shares li { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-key { flex: none; inline-size: 0.7em; block-size: 0.7em; border-radius: 3px; background: var(--color-primary); }',
    '.sc-key[data-series="1"] { background: var(--color-secondary); }',
    '.sc-key[data-series="2"] { background: var(--color-warning); }',
    '.sc-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-2); }',
    '.sc-axis { display: grid; align-content: space-between; block-size: 10rem; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; text-align: end; line-height: 1; }',
    '.sc-bars { display: flex; align-items: end; gap: var(--space-2); block-size: 10rem; padding-inline: var(--space-1); border-block-end: 1px solid var(--color-control-border); background: repeating-linear-gradient(to top, var(--color-border) 0 1px, transparent 1px 50%); }',
    '.sc-month { flex: 1; display: flex; align-items: end; justify-content: center; gap: 2px; block-size: 100%; min-inline-size: 0; }',
    '.sc-month span { inline-size: min(0.85rem, 45%); border-radius: 3px 3px 0 0; background: var(--color-primary); }',
    '.sc-month span + span { background: color-mix(in srgb, var(--color-secondary) 55%, var(--color-background)); }',
    '.sc-month[data-on="true"] span:first-child { box-shadow: 0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-primary); }',
    '.sc-months { display: flex; gap: var(--space-2); grid-column: 2; padding-inline: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-months span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }',
    '.sc-ring-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-4); }',
    '.sc-ring { display: grid; place-items: center; inline-size: 8rem; aspect-ratio: 1; border-radius: 50%; }',
    '.sc-hole { display: grid; place-items: center; inline-size: 66%; aspect-ratio: 1; border-radius: 50%; background: var(--color-surface); text-align: center; line-height: 1.2; }',
    '.sc-hole strong { display: block; font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; }',
    '.sc-hole small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-shares { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-shares b { margin-inline-start: auto; padding-inline-start: var(--space-3); font-variant-numeric: tabular-nums; }',
    '.sc-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-tabs > span { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; }',
    '.sc-tabs > span[data-on="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.sc-tabs small { padding-inline: var(--space-1); border-radius: var(--radius-full); background: var(--color-background); border: 1px solid var(--color-border); font-variant-numeric: tabular-nums; }',
    '.sc-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.sc-table th, .sc-table td { padding-block: var(--space-2); padding-inline: var(--space-2); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); }',
    '.sc-table th { color: var(--color-muted-text); font-weight: 700; }',
    '.sc-table tr[data-on="true"] td { background: color-mix(in srgb, var(--color-primary) 7%, transparent); }',
    '.sc-table td:first-child, .sc-table td[data-col="amount"], .sc-table td[data-col="date"] { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sc-who { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-who span:last-child { overflow-wrap: anywhere; }',
    '.sc-box { display: inline-grid; place-items: center; inline-size: 1.15em; block-size: 1.15em; vertical-align: middle; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); }',
    '.sc-box[data-on="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-pill { display: inline-block; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-pill[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="info"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sc-pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-pages { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.sc-pages span { display: grid; place-items: center; min-inline-size: 2em; block-size: 2em; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-on-surface); background: var(--color-background); font-variant-numeric: tabular-nums; }',
    '.sc-pages span[data-on="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-goals { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-goals li { display: grid; gap: var(--space-1); }',
    '.sc-goals div { display: flex; justify-content: space-between; gap: var(--space-2); }',
    '.sc-goals b { font-variant-numeric: tabular-nums; }',
    '.sc-meter { display: block; block-size: 0.5em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-meter span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.sc-goals li:last-child .sc-meter span { background: var(--color-success); }',
    '.sc-feed { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-feed li { display: flex; align-items: start; gap: var(--space-2); }',
    '.sc-feed li > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-feed small { color: var(--color-muted-text); }',
    '.sc-feed-head u { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-underline-offset: 3px; }',
    '.sc-toast { justify-self: end; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sc-toast u { font-weight: 700; text-underline-offset: 3px; }',
    '@container (min-width: 52rem) { .sc-pair { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } }',
    '@container (max-width: 52rem) { .sc-table [data-col="date"] { display: none; } }',
    '@container (max-width: 34rem) {',
    '  .sc-dash { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-side { grid-template-rows: auto; padding-block: var(--space-3); border-inline-end: 0; border-block-end: 1px solid var(--color-border); }',
    '  .sc-groups, .sc-me, .sc-search .sc-kbd, .sc-crumbs { display: none; }',
    '  .sc-brand .sc-menu { display: inline-flex; }',
    // Phone width (task 5.5, B-076, B-084): the column never grows past the screen to fit the table, and a large
    // spacing of the identity does not eat the narrow width (a real page tightens its padding on a phone too).
    '  .sc-main { grid-template-columns: minmax(0, 1fr); padding: var(--space-3); gap: var(--space-4); }',
    '  .sc-kpis { grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); }',
    '  .sc-panel { padding: var(--space-3); }',
    '  .sc-table th, .sc-table td { padding-inline: var(--space-1); }',
    '  .sc-table [data-col="check"], .sc-table [data-col="amount"], .sc-who .sc-avatar { display: none; }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var root = el('div', 'sc-dash');

    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function meter(cls, share) {
      var m = el('span', cls);
      var fill = el('span');
      fill.style.inlineSize = Math.round(share * 100) + '%';
      m.appendChild(fill);
      return m;
    }
    function box(on) {
      var b = el('span', 'sc-box');
      if (on) {
        b.setAttribute('data-on', 'true');
        b.appendChild(ctx.icon('check'));
      }
      return b;
    }
    function panel(title) {
      var p = el('section', 'sc-panel');
      var h = el('div', 'sc-panel-head');
      h.appendChild(el('h3', null, title));
      p.appendChild(h);
      return { root: p, head: h };
    }

    // The side menu.
    var side = el('nav', 'sc-side');
    var brand = el('div', 'sc-brand');
    brand.appendChild(el('span', 'sc-mark'));
    brand.appendChild(el('span', null, ctx.brand));
    var menu = el('span', 'sc-menu');
    menu.appendChild(ctx.icon('menu'));
    brand.appendChild(menu);
    side.appendChild(brand);
    var groups = el('div', 'sc-groups');
    T.sections.forEach(function (sec, s) {
      var g = el('div', 'sc-group');
      g.appendChild(el('small', null, sec[0]));
      sec[1].forEach(function (it, i) {
        var a = el('a', 'sc-item');
        a.setAttribute('href', '#');
        a.setAttribute('tabindex', '-1');
        if (s === 0 && i === 0) {
          a.setAttribute('data-on', 'true');
          a.setAttribute('aria-current', 'page');
        }
        a.appendChild(ctx.icon(it[0]));
        a.appendChild(el('span', null, it[1]));
        if (it[2]) a.appendChild(el('span', 'sc-count', ctx.num(it[2])));
        g.appendChild(a);
      });
      groups.appendChild(g);
    });
    side.appendChild(groups);
    var me = el('div', 'sc-me');
    me.appendChild(avatar(T.user[2]));
    var meText = el('span');
    meText.appendChild(el('strong', null, T.user[0]));
    meText.appendChild(el('small', null, T.user[1]));
    me.appendChild(meText);
    side.appendChild(me);
    root.appendChild(side);

    var main = el('main', 'sc-main');

    // The top bar.
    var bar = el('div', 'sc-bar-top');
    var search = el('div', 'sc-search');
    search.appendChild(ctx.icon('search'));
    search.appendChild(el('span', null, T.search));
    var keys = el('span', 'sc-kbd', T.keys);
    keys.setAttribute('dir', 'ltr');
    search.appendChild(keys);
    bar.appendChild(search);
    var tools = el('div', 'sc-tools');
    var bell = el('span', 'sc-iconbtn');
    bell.appendChild(ctx.icon('bell'));
    bell.appendChild(el('span', 'sc-dot'));
    tools.appendChild(bell);
    var gear = el('span', 'sc-iconbtn');
    gear.appendChild(ctx.icon('settings'));
    tools.appendChild(gear);
    tools.appendChild(avatar(T.user[2]));
    bar.appendChild(tools);
    main.appendChild(bar);

    var crumbs = el('div', 'sc-crumbs');
    crumbs.appendChild(el('span', null, T.crumbs[0]));
    crumbs.appendChild(ctx.icon('chevron'));
    crumbs.appendChild(el('span', null, T.crumbs[1]));
    main.appendChild(crumbs);

    var top = el('div', 'sc-top');
    var heading = el('div');
    heading.appendChild(el('h2', null, T.title));
    heading.appendChild(el('small', null, T.updated));
    top.appendChild(heading);
    var acts = el('div', 'sc-top-actions');
    var seg = el('span', 'sc-seg');
    T.range.forEach(function (r, i) {
      var s = el('span', null, r);
      if (i === 2) s.setAttribute('data-on', 'true');
      seg.appendChild(s);
    });
    acts.appendChild(seg);
    acts.appendChild(el('span', 'sc-alt', T.export));
    acts.appendChild(ctx.button(T.action));
    top.appendChild(acts);
    main.appendChild(top);

    var alert = el('div', 'sc-alert');
    alert.appendChild(ctx.icon('bell'));
    alert.appendChild(el('span', null, T.alert[0]));
    alert.appendChild(el('u', null, T.alert[1]));
    main.appendChild(alert);

    // The numbers.
    var kpis = el('section', 'sc-kpis');
    T.kpis.forEach(function (k) {
      var card = el('div', 'sc-kpi');
      card.appendChild(el('span', null, k[0]));
      card.appendChild(el('strong', null, ctx.num(k[1])));
      var foot = el('div', 'sc-kpi-foot');
      var delta = el('span', 'sc-delta');
      delta.setAttribute('data-tone', k[2] >= 0 ? 'up' : 'down');
      delta.appendChild(
        el(
          'span',
          null,
          (k[2] >= 0 ? '▲ ' : '▼ ') + ctx.num(Math.abs(k[2]), { style: 'percent', maximumFractionDigits: 1 })
        )
      );
      delta.appendChild(el('small', null, T.vsLast));
      foot.appendChild(delta);
      var spark = el('span', 'sc-spark');
      k[3].forEach(function (v) {
        var s = el('span');
        s.style.blockSize = v * 10 + '%';
        spark.appendChild(s);
      });
      foot.appendChild(spark);
      card.appendChild(foot);
      kpis.appendChild(card);
    });
    main.appendChild(kpis);

    // The chart and the ring.
    var pair = el('div', 'sc-pair');
    var C = T.chart;
    var chart = panel(C.title);
    var legend = el('div', 'sc-legend');
    C.legend.forEach(function (l, i) {
      var s = el('span');
      var key = el('span', 'sc-key');
      key.setAttribute('data-series', String(i));
      s.appendChild(key);
      s.appendChild(el('span', null, l));
      legend.appendChild(s);
    });
    chart.head.appendChild(legend);
    var plot = el('div', 'sc-plot');
    var axis = el('div', 'sc-axis');
    C.axis.forEach(function (a) {
      axis.appendChild(el('span', null, a ? ctx.num(a) + ' ' + C.unit : ctx.num(0)));
    });
    plot.appendChild(axis);
    var bars = el('div', 'sc-bars');
    C.months.forEach(function (m, i) {
      var month = el('div', 'sc-month');
      if (i === C.months.length - 1) month.setAttribute('data-on', 'true');
      C.values.forEach(function (series) {
        var b = el('span');
        b.style.blockSize = Math.round((series[i] / C.axis[0]) * 100) + '%';
        month.appendChild(b);
      });
      bars.appendChild(month);
    });
    plot.appendChild(bars);
    var months = el('div', 'sc-months');
    C.months.forEach(function (m) {
      months.appendChild(el('span', null, m));
    });
    plot.appendChild(months);
    chart.root.appendChild(plot);
    pair.appendChild(chart.root);

    var R = T.ring;
    var ring = panel(R.title);
    var row = el('div', 'sc-ring-row');
    var donut = el('div', 'sc-ring');
    var colors = ['var(--color-primary)', 'var(--color-secondary)', 'var(--color-warning)'];
    var at = 0;
    donut.style.background =
      'conic-gradient(' +
      R.parts
        .map(function (p, i) {
          var from = at;
          at += p[1];
          return colors[i] + ' ' + Math.round(from * 100) + '% ' + Math.round(at * 100) + '%';
        })
        .join(', ') +
      ')';
    var hole = el('div', 'sc-hole');
    var holeText = el('span');
    holeText.appendChild(el('strong', null, ctx.num(R.count)));
    holeText.appendChild(el('small', null, R.total));
    hole.appendChild(holeText);
    donut.appendChild(hole);
    row.appendChild(donut);
    var shares = el('ul', 'sc-shares');
    R.parts.forEach(function (p, i) {
      var li = el('li');
      var key = el('span', 'sc-key');
      key.setAttribute('data-series', String(i));
      li.appendChild(key);
      li.appendChild(el('span', null, p[0]));
      li.appendChild(el('b', null, ctx.num(p[1], { style: 'percent' })));
      shares.appendChild(li);
    });
    row.appendChild(shares);
    ring.root.appendChild(row);
    pair.appendChild(ring.root);
    main.appendChild(pair);

    // The orders table.
    var D = T.table;
    var wrap = panel(D.title);
    wrap.root.classList.add('sc-table-wrap');
    var filter = el('span', 'sc-alt');
    filter.appendChild(ctx.icon('settings'));
    filter.appendChild(el('span', null, D.filter));
    wrap.head.appendChild(filter);
    var tabs = el('div', 'sc-tabs');
    D.tabs.forEach(function (tb, i) {
      var s = el('span');
      if (i === 0) s.setAttribute('data-on', 'true');
      s.appendChild(el('span', null, tb[0]));
      s.appendChild(el('small', null, ctx.num(tb[1])));
      tabs.appendChild(s);
    });
    wrap.root.appendChild(tabs);
    var table = el('table', 'sc-table');
    var thead = el('thead');
    var hr = el('tr');
    var th0 = el('th');
    th0.setAttribute('data-col', 'check');
    th0.appendChild(box(false));
    hr.appendChild(th0);
    var cols = [null, null, 'date', 'amount', null];
    D.head.forEach(function (h, i) {
      var th = el('th', null, h);
      if (cols[i]) th.setAttribute('data-col', cols[i]);
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    D.rows.forEach(function (r, n) {
      var tr = el('tr');
      if (n === 1) tr.setAttribute('data-on', 'true');
      var c0 = el('td');
      c0.setAttribute('data-col', 'check');
      c0.appendChild(box(n === 1));
      tr.appendChild(c0);
      tr.appendChild(el('td', null, ctx.num(Number(r[0]), { useGrouping: false })));
      var who = el('td');
      var w = el('span', 'sc-who');
      w.appendChild(avatar(r[2]));
      w.appendChild(el('span', null, r[1]));
      who.appendChild(w);
      tr.appendChild(who);
      var date = el('td', null, ctx.num(r[3]) + ' ' + D.month);
      date.setAttribute('data-col', 'date');
      tr.appendChild(date);
      var amount = el('td', null, ctx.num(r[4]));
      amount.setAttribute('data-col', 'amount');
      tr.appendChild(amount);
      var td = el('td');
      var pill = el('span', 'sc-pill', r[6]);
      pill.setAttribute('data-tone', r[5]);
      td.appendChild(pill);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.root.appendChild(table);
    var pager = el('div', 'sc-pager');
    pager.appendChild(
      el('span', null, ctx.num(1) + '–' + ctx.num(D.rows.length) + ' ' + D.pager[0] + ' ' + ctx.num(D.tabs[0][1]))
    );
    var pages = el('div', 'sc-pages');
    pages.appendChild(el('span', null, D.pager[1]));
    [1, 2, 3].forEach(function (p) {
      var s = el('span', null, ctx.num(p));
      if (p === 1) s.setAttribute('data-on', 'true');
      pages.appendChild(s);
    });
    pages.appendChild(el('span', null, D.pager[2]));
    pager.appendChild(pages);
    wrap.root.appendChild(pager);
    main.appendChild(wrap.root);

    // Goals and activity.
    var pair2 = el('div', 'sc-pair');
    var goals = panel(T.goals.title);
    var gl = el('ul', 'sc-goals');
    T.goals.items.forEach(function (g) {
      var li = el('li');
      var line = el('div');
      line.appendChild(el('span', null, g[0]));
      line.appendChild(el('b', null, ctx.num(g[1], { style: 'percent' })));
      li.appendChild(line);
      li.appendChild(meter('sc-meter', g[1]));
      gl.appendChild(li);
    });
    goals.root.appendChild(gl);
    var A = T.activity;
    var activity = panel(A.title);
    activity.head.classList.add('sc-feed-head');
    activity.head.appendChild(el('u', null, A.all));
    var feed = el('ul', 'sc-feed');
    A.items.forEach(function (a) {
      var li = el('li');
      li.appendChild(avatar(a[0]));
      var tx = el('span');
      var line = el('span');
      line.appendChild(el('strong', null, a[1]));
      line.appendChild(document.createTextNode(' ' + a[2]));
      tx.appendChild(line);
      tx.appendChild(el('small', null, a[3]));
      li.appendChild(tx);
      feed.appendChild(li);
    });
    activity.root.appendChild(feed);
    pair2.appendChild(activity.root);
    pair2.appendChild(goals.root);
    main.appendChild(pair2);

    var toast = el('div', 'sc-toast');
    toast.appendChild(ctx.icon('check'));
    toast.appendChild(el('span', null, T.toast[0]));
    toast.appendChild(el('u', null, T.toast[1]));
    main.appendChild(toast);

    root.appendChild(main);
    return root;
  }

  H.scenes.dashboard = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);
