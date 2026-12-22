/*
 * Pattern «Reports» (catalog plan, phase 3, batch 4, 2026-12-08): figures for a period, read, compared and taken
 * away as a file: a shop's sales, best sellers, profit, stock value, VAT and payment ways; any work tool's reports.
 * Three forms: a period bar over sections one after another, one report at a time in tabs, a sheet ready to print
 * or export. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the
 * identity's variables and its layout in words. Small screens first; the second layout starts at 768px. Charts are
 * plain markup: a bar's size is a class, the plot is hidden from screen readers and a line of text says what it shows.
 * Browser: registers on window.Hawiya.patterns; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/patterns.js'));
  else root.Hawiya.patterns.register(factory(root.Hawiya.patterns));
})(typeof self !== 'undefined' ? self : this, function (pt) {
  'use strict';

  var both = pt.both;
  var h = pt.tag;
  var TITLE = both('التقارير', 'Reports');
  function fmt(n) {
    var parts = String(n).split('.');
    return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (parts[1] ? '.' + parts[1] : '');
  }
  function sar(n) {
    return both(fmt(n) + ' ر.س', 'SAR ' + fmt(n));
  }
  function num(n) {
    return both(fmt(n), fmt(n));
  }
  // A change against the period before: an arrow and a word, never the colour alone; whether it is good sets the tint.
  function delta(c, up, amount, good) {
    return h(
      'span.' + c + '-delta.' + c + (good ? '-good' : '-bad'),
      h('span.' + c + '-arrow', { 'aria-hidden': 'true' }, up ? '↑' : '↓'),
      both((up ? 'ارتفع ' : 'انخفض ') + amount + '٪', (up ? 'Up ' : 'Down ') + amount + '%')
    );
  }
  function deltaCss(c) {
    return (
      '.' +
      c +
      '-delta { display: inline-flex; align-items: center; gap: var(--space-1); padding: 2px var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-on-surface); white-space: nowrap; }\n' +
      '.' +
      c +
      '-good { background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-bad { background: color-mix(in srgb, var(--color-danger) 12%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-good .' +
      c +
      '-arrow { color: var(--color-success); }\n' +
      '.' +
      c +
      '-bad .' +
      c +
      '-arrow { color: var(--color-danger); }\n'
    );
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // One class per size a chart uses: .c-h62 { block-size: 62%; }, .c-w54 { inline-size: 54%; }.
  function sizeCss(c, key, prop, list) {
    var seen = {};
    var out = '';
    list.forEach(function (n) {
      if (n === null || seen[n]) return;
      seen[n] = true;
      out += '.' + c + '-' + key + n + ' { ' + prop + ': ' + n + '%; }\n';
    });
    return out;
  }
  function keyCss(c) {
    return (
      '.' +
      c +
      '-export { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: break-word; }\n';
  function cardCss(sel) {
    return (
      sel +
      ' { display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n'
    );
  }
  function exportKeys(c) {
    return h(
      'div.' + c + '-keys',
      h(
        'button.' + c + '-export',
        { type: 'button' },
        h('span', { 'aria-hidden': 'true' }, '↓'),
        both('Excel', 'Excel')
      ),
      h('button.' + c + '-export', { type: 'button' }, h('span', { 'aria-hidden': 'true' }, '↓'), both('PDF', 'PDF'))
    );
  }
  function select(c, label, options) {
    return h(
      'label.' + c + '-pick',
      h('span', label),
      h(
        'select',
        options.map(function (o, i) {
          return h('option', i ? {} : { selected: '' }, o);
        })
      )
    );
  }
  var BRANCHES = [
    both('كل الفروع', 'All branches'),
    both('الرياض – العليا', 'Riyadh – Olaya'),
    both('جدة – التحلية', 'Jeddah – Tahlia'),
    both('الدمام – الشاطئ', 'Dammam – Shatea')
  ];
  var CASHIERS = [
    both('كل الكاشيرين', 'All cashiers'),
    both('ماجد القرني', 'Majed Alqarni'),
    both('هيا السبيعي', 'Haya Alsubaie'),
    both('تركي الزهراني', 'Turki Alzahrani')
  ];

  /* ---------- the period bar and sections (November 2026, all branches) ---------- */
  var PERIODS = [both('اليوم', 'Today'), both('الأسبوع', 'Week'), both('الشهر', 'Month'), both('مخصّص', 'Custom')];
  var SALES = [
    [both('الإجمالي شامل الضريبة', 'Gross with VAT'), 474830],
    [both('المرتجعات', 'Refunds'), 7240],
    [both('الصافي قبل الضريبة', 'Net before VAT'), 406600],
    [both('الضريبة', 'VAT'), 60990]
  ];
  // Each day of November in % of the busiest (Friday 27th, a payday); Thursdays to Saturdays are busier.
  var DAYS = [
    44, 40, 42, 45, 66, 80, 72, 46, 41, 43, 47, 68, 82, 74, 45, 42, 44, 48, 69, 84, 75, 47, 43, 46, 50, 79, 100, 95, 58,
    52
  ];
  var BEST = [
    [both('أرز بسمتي الوليمة 5 كجم', 'Alwalimah basmati rice 5 kg'), 412, 18952],
    [both('حليب المراعي كامل الدسم 2 لتر', 'Almarai full-fat milk 2 L'), 1284, 14124],
    [both('مياه نوفا 330 مل × 40', 'Nova water 330 ml × 40'), 655, 13755],
    [both('تمر سكري القصيم 1 كجم', 'Qassim Sukkari dates 1 kg'), 298, 11324],
    [both('زيت عافية دوار الشمس 1.5 لتر', 'Afia sunflower oil 1.5 L'), 371, 8904]
  ];
  // category, net sales, profit, margin %
  var PROFIT = [
    [both('المنظفات والعناية', 'Cleaning and care'), 61800, 25960, 42],
    [both('المشروبات', 'Drinks'), 54900, 20860, 38],
    [both('الخضار والفواكه', 'Fruit and vegetables'), 86200, 31560, 37],
    [both('المواد الغذائية الجافة', 'Dry groceries'), 121300, 30330, 25],
    [both('الألبان والأجبان', 'Dairy and cheese'), 82400, 19780, 24]
  ];
  var PAYS = [
    ['a', both('مدى', 'mada'), 54, 256410],
    ['b', both('Apple Pay', 'Apple Pay'), 21, 99710],
    ['c', both('نقدًا', 'Cash'), 18, 85470],
    ['d', both('STC Pay', 'STC Pay'), 7, 33240]
  ];
  function section(c, id, title, sum, kids, wide) {
    return h(
      wide ? 'section.' + c + '-sec.' + c + '-wide' : 'section.' + c + '-sec',
      { 'aria-labelledby': id },
      h('div.' + c + '-shead', h('h2', { id: id }, title), h('p.' + c + '-sum', sum)),
      kids
    );
  }

  /* ---------- one report at a time (the sales tab shown) ---------- */
  var TABS = [
    both('المبيعات', 'Sales'),
    both('الأكثر مبيعًا', 'Best sellers'),
    both('الربح', 'Profit'),
    both('المخزون', 'Stock'),
    both('الضريبة', 'VAT'),
    both('طرق الدفع', 'Payment ways')
  ];
  // label, this period, the period before, up, change %, good
  var COMPARE = [
    [both('الإجمالي شامل الضريبة', 'Gross with VAT'), 474830, 436120, true, 9, true, true],
    [both('المرتجعات', 'Refunds'), 7240, 8050, false, 10, true, true],
    [both('الصافي قبل الضريبة', 'Net before VAT'), 406600, 372235, true, 9, true, true],
    [both('الإيصالات', 'Receipts'), 5412, 5106, true, 6, true, false]
  ];
  // Sales by day of the week, this period and the one before, in % of the top.
  var WEEK = [
    [both('الأحد', 'Sun'), 52, 49],
    [both('الإثنين', 'Mon'), 48, 45],
    [both('الثلاثاء', 'Tue'), 50, 47],
    [both('الأربعاء', 'Wed'), 55, 50],
    [both('الخميس', 'Thu'), 78, 72],
    [both('الجمعة', 'Fri'), 100, 90],
    [both('السبت', 'Sat'), 84, 80]
  ];
  // branch, receipts, gross, refunds, net, change %
  var BY_BRANCH = [
    [both('الرياض – العليا', 'Riyadh – Olaya'), 2384, 212640, 3120, 182191, 11],
    [both('جدة – التحلية', 'Jeddah – Tahlia'), 1796, 158970, 2610, 135965, 8],
    [both('الدمام – الشاطئ', 'Dammam – Shatea'), 1232, 103220, 1510, 88444, 6]
  ];
  var COLS = [
    both('الإيصالات', 'Receipts'),
    both('الإجمالي', 'Gross'),
    both('المرتجعات', 'Refunds'),
    both('الصافي', 'Net'),
    both('التغير', 'Change')
  ];
  function branchRow(r, total) {
    return h(
      total ? 'tr.pt-rptabs-total' : 'tr',
      h('th', { scope: 'row' }, r[0]),
      [1, 2, 3, 4].map(function (k) {
        return h('td', { 'data-label': COLS[k - 1] }, num(r[k]));
      }),
      h('td', { 'data-label': COLS[4] }, delta('pt-rptabs', true, r[5], true))
    );
  }

  /* ---------- the sheet (the VAT report for the return) ---------- */
  // item, amount, VAT; a group's head; a total
  var VAT_ROWS = [
    ['group', both('المبيعات', 'Sales')],
    [null, both('المبيعات الخاضعة للنسبة الأساسية 15٪', 'Standard-rated sales, 15%'), '412,896.52', '61,934.48'],
    [null, both('المرتجعات والتعديلات', 'Refunds and adjustments'), '−6,296.52', '−944.48'],
    [null, both('المبيعات الخاضعة للنسبة الصفرية', 'Zero-rated sales'), '8,450.00', '0.00'],
    [null, both('المبيعات المعفاة', 'Exempt sales'), '0.00', '0.00'],
    ['total', both('إجمالي المبيعات وضريبة المخرجات', 'Total sales and output VAT'), '415,050.00', '60,990.00'],
    ['group', both('المشتريات', 'Purchases')],
    [null, both('المشتريات الخاضعة للنسبة الأساسية 15٪', 'Standard-rated purchases, 15%'), '256,100.00', '38,415.00'],
    [null, both('الاستيراد المدفوعة ضريبته في الجمارك', 'Imports with VAT paid at customs'), '0.00', '0.00'],
    [null, both('المشتريات الخاضعة للنسبة الصفرية', 'Zero-rated purchases'), '3,200.00', '0.00'],
    ['total', both('إجمالي المشتريات وضريبة المدخلات', 'Total purchases and input VAT'), '259,300.00', '38,415.00']
  ];

  // A figure keeps its minus sign before it in a right-to-left page.
  function figure(x) {
    return x.charAt(0) === '−' ? h('span', { dir: 'ltr' }, x) : x;
  }

  return {
    id: 'reports',
    forms: [
      {
        id: 'filters',
        name: both('شريط الفترة وأقسام متتالية', 'Period bar over sections'),
        fit: both(
          'لتقرير يُقرأ كله في صفحة واحدة: مبيعات المتجر وأرباحه وضريبته وطرق الدفع، أو أي تقارير عمل لفترة',
          'For reports read whole on one page: a shop’s sales, profit, VAT and payment ways, or any work tool’s reports for a period'
        ),
        layout: both(
          [
            'في الأعلى العنوان والنطاق الحالي (الفروع والفترة) بخط صغير، ومفتاحا التصدير «Excel» و«PDF» في نهاية الصف.',
            'تحته شريط الفترة يبقى في أعلى الشاشة عند التمرير: أزرار متلاصقة (اليوم، الأسبوع، الشهر، مخصّص) المختار منها بلون الأساسي، ثم قائمتا الفرع والكاشير بتسميتهما؛ تغييره يغيّر الأقسام كلها.',
            'ثم أقسام التقارير واحدًا بعد واحد، لكل قسم بطاقة: عنوانه وسطر ملخّص بالرقم الأهم وتغيره عن الفترة السابقة بسهم وكلمة، ثم رسم أو جدول صغير: المبيعات (أربعة أرقام ثم عمود لكل يوم وسطر نصي يقول ما يظهره)، الأكثر مبيعًا (جدول مرتّب وتحته عدد بطيئة الحركة ورابطها)، الربح بالفئة (شريط الهامش ونسبته ومبلغ الربح، وسطر «يظهر للمالك ومن له الصلاحية»)، طرق الدفع (شريط واحد مقسّم ومفتاح بالاسم والنسبة والمبلغ)، والضريبة (المخرجات والمدخلات والصافي).',
            'الرسم مخفي عن قارئ الشاشة ويقوم مقامه سطر نصي؛ الألوان لا تحمل معنى وحدها، فكل جزء له اسمه ونسبته مكتوبة.',
            'على الجوال: عمود واحد، وأزرار الفترة في صف بعرض الشاشة والقائمتان جنبًا إلى جنب تحتها؛ الجداول بأعمدة قليلة تلتف نصوصها ولا تتجاوز الشاشة.',
            'من 768px: قسم المبيعات بعرض الصفحة، والأقسام الأخرى في شبكة من عمودين؛ أقسام أخرى (قيمة المخزون لكل فرع وغيرها) بطاقات بالشكل نفسه.'
          ],
          [
            'At the top the title and the current scope (branches and period) in small type, with the «Excel» and «PDF» export keys at the end of the row.',
            'Under it the period bar, which stays at the top of the screen while scrolling: joined keys (Today, Week, Month, Custom) with the chosen one in the primary colour, then the branch and cashier lists with their labels; changing it changes every section.',
            'Then the report sections one after another, each a card: its title and a summary line with the key figure and its change against the period before as an arrow and a word, then a chart or a small table: sales (four figures, then a bar for each day and a line of text saying what it shows), best sellers (a ranked table with the count of slow movers and their link under it), profit by category (a margin bar with its share and the profit amount, and a «Shown to the owner and those allowed» line), payment ways (one split bar and a key with the name, share and amount), and VAT (output, input and the net).',
            'The plot is hidden from screen readers and a line of text stands in for it; colour never carries meaning alone, each part has its name and share written out.',
            'On a phone: one column, the period keys in a row across the screen with the two lists side by side under them; the tables have few columns whose text wraps and never goes past the screen.',
            'From 768px: the sales section across the page and the other sections in a two-column grid; further sections (stock value per branch and others) are cards of the same shape.'
          ]
        ),
        tree: h(
          'main.pt-rpfilter',
          h(
            'header.pt-rpfilter-head',
            h(
              'div',
              h('h1.pt-rpfilter-title', TITLE),
              h('p.pt-rpfilter-scope', both('كل الفروع · 1–30 نوفمبر 2026', 'All branches · 1–30 November 2026'))
            ),
            exportKeys('pt-rpfilter')
          ),
          h(
            'div.pt-rpfilter-bar',
            { role: 'group', 'aria-label': both('الفترة والتصفية', 'Period and filters') },
            h(
              'div.pt-rpfilter-periods',
              { role: 'group', 'aria-label': both('الفترة', 'Period') },
              PERIODS.map(function (p, i) {
                return h('button', { type: 'button', 'aria-pressed': i === 2 ? 'true' : 'false' }, p);
              })
            ),
            h(
              'div.pt-rpfilter-picks',
              select('pt-rpfilter', both('الفرع', 'Branch'), BRANCHES),
              select('pt-rpfilter', both('الكاشير', 'Cashier'), CASHIERS)
            )
          ),
          h(
            'div.pt-rpfilter-secs',
            section(
              'pt-rpfilter',
              'pt-rpfilter-sales',
              both('المبيعات', 'Sales'),
              [
                h('b', both('الصافي 406,600 ر.س', 'Net SAR 406,600')),
                delta('pt-rpfilter', true, 9, true),
                h('span', both('عن أكتوبر', 'vs October'))
              ],
              [
                h(
                  'dl.pt-rpfilter-stats',
                  SALES.map(function (s) {
                    return h('div', h('dt', s[0]), h('dd', sar(s[1])));
                  })
                ),
                h(
                  'ol.pt-rpfilter-days',
                  { 'aria-hidden': 'true' },
                  DAYS.map(function (d, i) {
                    var day = i + 1;
                    return h(
                      'li',
                      h('span.pt-rpfilter-bar.pt-rpfilter-h' + d),
                      h('span.pt-rpfilter-day', day % 7 === 1 ? String(day) : '')
                    );
                  })
                ),
                h(
                  'p.pt-rpfilter-note',
                  both(
                    'المبيعات اليومية في نوفمبر: الذروة الجمعة 27 (يوم الراتب) بـ 22,860 ر.س، وأقل يوم الإثنين 2 بـ 9,140 ر.س؛ الخميس إلى السبت أعلى أيام الأسبوع.',
                    'Daily sales in November: the peak was Friday 27th (payday) at SAR 22,860 and the lowest Monday 2nd at SAR 9,140; Thursday to Saturday are the busiest days.'
                  )
                )
              ],
              true
            ),
            section(
              'pt-rpfilter',
              'pt-rpfilter-best',
              both('الأكثر مبيعًا', 'Best sellers'),
              [h('span', both('أعلى 5 منتجات: 14٪ من المبيعات', 'Top 5 items: 14% of sales'))],
              [
                h(
                  'table.pt-rpfilter-table',
                  h('caption.pt-rpfilter-sr', both('الأكثر مبيعًا في نوفمبر', 'Best sellers in November')),
                  h(
                    'thead',
                    h(
                      'tr',
                      h('th', { scope: 'col' }, '#'),
                      h('th', { scope: 'col' }, both('المنتج', 'Item')),
                      h('th.pt-rpfilter-num', { scope: 'col' }, both('الكمية', 'Units')),
                      h('th.pt-rpfilter-num', { scope: 'col' }, both('المبيعات ر.س', 'Sales SAR'))
                    )
                  ),
                  h(
                    'tbody',
                    BEST.map(function (b, i) {
                      return h(
                        'tr',
                        h('td.pt-rpfilter-rank', String(i + 1)),
                        h('th', { scope: 'row' }, b[0]),
                        h('td.pt-rpfilter-num', num(b[1])),
                        h('td.pt-rpfilter-num', num(b[2]))
                      );
                    })
                  )
                ),
                h(
                  'p.pt-rpfilter-slow',
                  h('span', both('14 منتجًا لم يُبع منذ 30 يومًا', '14 items not sold in 30 days')),
                  h('a', { href: '#' }, both('بطيئة الحركة', 'Slow movers'))
                )
              ]
            ),
            section(
              'pt-rpfilter',
              'pt-rpfilter-profit',
              both('الربح بالفئة', 'Profit by category'),
              [
                h('b', both('الربح 128,490 ر.س', 'Profit SAR 128,490')),
                h('span', both('الهامش 31.6٪', 'Margin 31.6%'))
              ],
              [
                h(
                  'ul.pt-rpfilter-margins',
                  PROFIT.map(function (p) {
                    return h(
                      'li',
                      h('span.pt-rpfilter-cat', p[0]),
                      h('span.pt-rpfilter-amt', sar(p[2])),
                      h(
                        'span.pt-rpfilter-track',
                        { 'aria-hidden': 'true' },
                        h('span.pt-rpfilter-fill.pt-rpfilter-w' + Math.round(p[3] * 2))
                      ),
                      h('span.pt-rpfilter-pct', both('هامش ' + p[3] + '٪', p[3] + '% margin'))
                    );
                  })
                ),
                h(
                  'p.pt-rpfilter-lock',
                  both(
                    'يظهر للمالك ومن له صلاحية رؤية التكلفة والربح.',
                    'Shown to the owner and those allowed to see cost and profit.'
                  )
                )
              ]
            ),
            section(
              'pt-rpfilter',
              'pt-rpfilter-pay',
              both('طرق الدفع', 'Payment ways'),
              [h('span', both('مدى أكثرها بـ 54٪ من المبيعات', 'mada leads with 54% of sales'))],
              [
                h(
                  'div.pt-rpfilter-split',
                  { 'aria-hidden': 'true' },
                  PAYS.map(function (p) {
                    return h('span.pt-rpfilter-seg.pt-rpfilter-pay-' + p[0] + '.pt-rpfilter-w' + p[2]);
                  })
                ),
                h(
                  'ul.pt-rpfilter-ways',
                  PAYS.map(function (p) {
                    return h(
                      'li',
                      h('span.pt-rpfilter-dot.pt-rpfilter-pay-' + p[0], { 'aria-hidden': 'true' }),
                      h('span.pt-rpfilter-way', p[1]),
                      h('b', both(p[2] + '٪', p[2] + '%')),
                      h('span.pt-rpfilter-amt', sar(p[3]))
                    );
                  })
                )
              ]
            ),
            section(
              'pt-rpfilter',
              'pt-rpfilter-vat',
              both('ضريبة القيمة المضافة', 'VAT'),
              [h('b', both('الصافي المستحق 22,575 ر.س', 'Net due SAR 22,575'))],
              [
                h(
                  'dl.pt-rpfilter-vatlist',
                  h('div', h('dt', both('ضريبة المخرجات (المبيعات)', 'Output VAT (sales)')), h('dd', sar(60990))),
                  h('div', h('dt', both('ضريبة المدخلات (المشتريات)', 'Input VAT (purchases)')), h('dd', sar(38415))),
                  h('div.pt-rpfilter-net', h('dt', both('الصافي للإقرار', 'Net for the return')), h('dd', sar(22575)))
                ),
                h(
                  'a.pt-rpfilter-open',
                  { href: '#' },
                  both('تقرير الإقرار لهيئة الزكاة', 'The report for the ZATCA return')
                )
              ]
            )
          )
        ),
        css:
          '.pt-rpfilter' +
          BASE +
          srCss('pt-rpfilter') +
          '.pt-rpfilter-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-rpfilter-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-rpfilter-scope { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rpfilter-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          keyCss('pt-rpfilter') +
          '.pt-rpfilter-bar { position: sticky; inset-block-start: 0; z-index: 2; display: grid; gap: var(--space-3); padding-block: var(--space-3); background: var(--color-background); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-rpfilter-periods { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2px; padding: 2px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }\n' +
          '.pt-rpfilter-periods button { min-block-size: 40px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-sm); background: none; color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rpfilter-periods [aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-rpfilter-picks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-rpfilter-pick { display: grid; gap: 2px; min-inline-size: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-rpfilter-pick select { inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 400; }\n' +
          '.pt-rpfilter-secs { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }\n' +
          cardCss('.pt-rpfilter-sec') +
          '.pt-rpfilter-shead { display: grid; gap: var(--space-1); }\n' +
          '.pt-rpfilter-sec h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-rpfilter-sum { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-rpfilter-sum b { color: var(--color-on-surface); font-size: var(--font-size-base); font-family: var(--font-numerals); }\n' +
          deltaCss('pt-rpfilter') +
          '.pt-rpfilter-stats { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-rpfilter-stats div { display: grid; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); background: var(--color-background); }\n' +
          '.pt-rpfilter-stats dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rpfilter-stats dd { margin: 0; font-weight: 700; font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-rpfilter-days { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(30, minmax(0, 1fr)); }\n' +
          '.pt-rpfilter-days li { display: grid; grid-template-rows: 120px auto; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-rpfilter-days li > .pt-rpfilter-bar { align-self: end; margin-inline: 1px; border-start-start-radius: 2px; border-start-end-radius: 2px; background: var(--color-primary); }\n' +
          '.pt-rpfilter-days li:first-child > .pt-rpfilter-bar { margin-inline-start: 0; }\n' +
          '.pt-rpfilter-day { min-block-size: 1.2em; font-size: var(--font-size-sm); line-height: 1.2; color: var(--color-muted-text); text-align: center; font-family: var(--font-numerals); }\n' +
          sizeCss('pt-rpfilter', 'h', 'block-size', DAYS) +
          '.pt-rpfilter-days { border-block-end: 0; background-image: linear-gradient(var(--color-border) 1px, transparent 1px); background-size: 100% 60px; background-repeat: repeat-y; }\n' +
          '.pt-rpfilter-note, .pt-rpfilter-lock { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rpfilter-note { padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rpfilter-table { inline-size: 100%; border-collapse: collapse; font-size: var(--font-size-sm); }\n' +
          '.pt-rpfilter-table th, .pt-rpfilter-table td { padding: var(--space-2) var(--space-1); text-align: start; vertical-align: top; border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-rpfilter-table thead th { font-weight: 600; color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-rpfilter-table tbody th { font-weight: 600; }\n' +
          '.pt-rpfilter-table tbody tr:last-child > * { border-block-end: 0; }\n' +
          '.pt-rpfilter-table .pt-rpfilter-num { text-align: end; font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-rpfilter-rank { inline-size: 1.5em; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-rpfilter-slow { margin: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-surface)); font-size: var(--font-size-sm); }\n' +
          '.pt-rpfilter-slow a, .pt-rpfilter-open { color: var(--color-accent-text); font-weight: 700; font-size: var(--font-size-sm); }\n' +
          '.pt-rpfilter-margins, .pt-rpfilter-ways { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-rpfilter-margins li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); }\n' +
          '.pt-rpfilter-cat { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rpfilter-amt { font-size: var(--font-size-sm); font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-rpfilter-track { block-size: 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); overflow: hidden; }\n' +
          '.pt-rpfilter-fill { display: block; block-size: 100%; border-radius: inherit; background: var(--color-success); }\n' +
          '.pt-rpfilter-pct { font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-rpfilter-split { display: flex; block-size: 20px; gap: 2px; border-radius: var(--radius-full); overflow: hidden; }\n' +
          '.pt-rpfilter-seg { flex: none; }\n' +
          '.pt-rpfilter-split .pt-rpfilter-seg:last-child { flex: 1; }\n' +
          sizeCss(
            'pt-rpfilter',
            'w',
            'inline-size',
            PROFIT.map(function (p) {
              return Math.round(p[3] * 2);
            }).concat(
              PAYS.map(function (p) {
                return p[2];
              })
            )
          ) +
          '.pt-rpfilter-pay-a { background: var(--color-primary); }\n' +
          '.pt-rpfilter-pay-b { background: var(--color-secondary); }\n' +
          '.pt-rpfilter-pay-c { background: var(--color-success); }\n' +
          '.pt-rpfilter-pay-d { background: var(--color-warning); }\n' +
          '.pt-rpfilter-ways li { display: grid; grid-template-columns: 12px minmax(0, 1fr) auto auto; align-items: center; gap: var(--space-2) var(--space-3); font-size: var(--font-size-sm); }\n' +
          '.pt-rpfilter-ways li + li { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rpfilter-dot { inline-size: 12px; block-size: 12px; border-radius: var(--radius-sm); }\n' +
          '.pt-rpfilter-ways b { font-family: var(--font-numerals); }\n' +
          '.pt-rpfilter-vatlist { margin: 0; display: grid; }\n' +
          '.pt-rpfilter-vatlist div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); font-size: var(--font-size-sm); }\n' +
          '.pt-rpfilter-vatlist dd { margin: 0; font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-rpfilter-vatlist .pt-rpfilter-net { border-block-end: 0; font-size: var(--font-size-base); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-rpfilter { padding: var(--space-6); gap: var(--space-5); }\n  .pt-rpfilter-title { font-size: var(--font-size-2xl); }\n  .pt-rpfilter-bar { grid-template-columns: minmax(0, 360px) minmax(0, 1fr); align-items: end; column-gap: var(--space-5); }\n  .pt-rpfilter-picks { max-inline-size: 480px; }\n  .pt-rpfilter-secs { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }\n  .pt-rpfilter-wide { grid-column: 1 / -1; padding: var(--space-5); }\n  .pt-rpfilter-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  .pt-rpfilter-days li { grid-template-rows: 180px auto; }\n  .pt-rpfilter-days { background-size: 100% 90px; }\n  .pt-rpfilter-days li > .pt-rpfilter-bar { margin-inline: 3px; }\n  .pt-rpfilter-table th, .pt-rpfilter-table td { padding-inline: var(--space-2); }\n}'
      },
      {
        id: 'tabs',
        name: both('تقرير واحد بالتبويبات', 'One report in tabs'),
        fit: both(
          'لتقارير كثيرة تُقرأ واحدًا واحدًا: المبيعات، الأكثر مبيعًا، الربح، المخزون، الضريبة، طرق الدفع',
          'For many reports read one at a time: sales, best sellers, profit, stock, VAT, payment ways'
        ),
        layout: both(
          [
            'في الأعلى العنوان، ثم صف أدوات: قائمة الفترة وقائمة الفرع بتسميتهما وزر «تصدير» في النهاية.',
            'ثم تبويبات التقارير (المبيعات، الأكثر مبيعًا، الربح، المخزون، الضريبة، طرق الدفع) بأدوار tablist وtab وtabpanel الحقيقية؛ المختار بلون الأساسي وخط تحته؛ يظهر تقرير واحد فقط.',
            'التقرير الظاهر: عنوانه والفترة مقابل الفترة السابقة، ثم أربع بطاقات مقارنة (الرقم الآن كبيرًا، ورقم الفترة السابقة بخط صغير، وشارة التغير بسهم وكلمة)، ثم رسم بعمودين لكل يوم من الأسبوع (الفترة الحالية بلون الأساسي والسابقة بلون باهت) بمفتاح وسطر نصي يقول ما يظهره، ثم جدوله بالفروع وسطر الإجمالي في آخره.',
            'على الجوال: التبويبات أزرار تلتف في سطرين، لا تمرير جانبي للصفحة؛ بطاقات المقارنة اثنتان في كل صف؛ كل صف من الجدول بطاقة صغيرة: الفرع بخط عريض ثم كل قيمة بتسميتها.',
            'من 768px: التبويبات في صف واحد بخط تحت المختار، والمقارنة أربع بطاقات في صف، والجدول جدول حقيقي بعناوين أعمدة والأرقام محاذاة إلى النهاية.'
          ],
          [
            'At the top the title, then a tools row: the period list and the branch list with their labels, and an «Export» key at the end.',
            'Then the report tabs (Sales, Best sellers, Profit, Stock, VAT, Payment ways) with real tablist, tab and tabpanel roles; the chosen one in the primary colour with a line under it; one report shows at a time.',
            'The shown report: its title and the period against the period before, then four comparison tiles (the figure now in large type, the period before’s figure in small type, and a change chip with an arrow and a word), then a chart with two bars for each day of the week (this period in the primary colour, the one before faded) with a key and a line of text saying what it shows, then its table by branch with a total row at the end.',
            'On a phone: the tabs are keys that wrap onto two lines, never a sideways scroll of the page; the comparison tiles two to a row; each table row is a small card: the branch in bold, then each value with its label.',
            'From 768px: the tabs in one row with a line under the chosen one, the comparison as four tiles in a row, and the table a real table with column headers and the figures aligned to the end.'
          ]
        ),
        tree: h(
          'main.pt-rptabs',
          h(
            'header.pt-rptabs-head',
            h('h1.pt-rptabs-title', TITLE),
            h(
              'div.pt-rptabs-tools',
              select('pt-rptabs', both('الفترة', 'Period'), [
                both('نوفمبر 2026', 'November 2026'),
                both('أكتوبر 2026', 'October 2026'),
                both('الربع الرابع 2026', 'Q4 2026'),
                both('فترة مخصّصة', 'Custom period')
              ]),
              select('pt-rptabs', both('الفرع', 'Branch'), BRANCHES),
              h(
                'button.pt-rptabs-export',
                { type: 'button', 'aria-haspopup': 'menu' },
                h('span', { 'aria-hidden': 'true' }, '↓'),
                both('تصدير', 'Export')
              )
            )
          ),
          h(
            'div.pt-rptabs-tabs',
            { role: 'tablist', 'aria-label': both('التقارير', 'Reports') },
            TABS.map(function (t, i) {
              return h(
                'button.pt-rptabs-tab',
                {
                  type: 'button',
                  role: 'tab',
                  id: 'pt-rptabs-tab-' + (i + 1),
                  'aria-selected': i ? 'false' : 'true',
                  'aria-controls': 'pt-rptabs-panel',
                  tabindex: i ? '-1' : '0'
                },
                t
              );
            })
          ),
          h(
            'section.pt-rptabs-panel',
            { id: 'pt-rptabs-panel', role: 'tabpanel', 'aria-labelledby': 'pt-rptabs-tab-1', tabindex: '0' },
            h(
              'div.pt-rptabs-phead',
              h('h2', both('المبيعات', 'Sales')),
              h(
                'p',
                both('نوفمبر 2026 مقابل أكتوبر 2026 · كل الفروع', 'November 2026 against October 2026 · all branches')
              )
            ),
            h(
              'ul.pt-rptabs-compare',
              COMPARE.map(function (c) {
                return h(
                  'li',
                  h('p.pt-rptabs-label', c[0]),
                  h('p.pt-rptabs-now', c[6] ? h('span', num(c[1]), h('small', both(' ر.س', ' SAR'))) : num(c[1])),
                  h('p.pt-rptabs-then', both('أكتوبر: ' + fmt(c[2]), 'October: ' + fmt(c[2]))),
                  delta('pt-rptabs', c[3], c[4], c[5])
                );
              })
            ),
            h(
              'figure.pt-rptabs-chart',
              h(
                'figcaption',
                h('b', both('المبيعات بأيام الأسبوع', 'Sales by day of the week')),
                h(
                  'span.pt-rptabs-legend',
                  h('span', h('i.pt-rptabs-key', { 'aria-hidden': 'true' }), both('نوفمبر', 'November')),
                  h(
                    'span',
                    h('i.pt-rptabs-key.pt-rptabs-key-then', { 'aria-hidden': 'true' }),
                    both('أكتوبر', 'October')
                  )
                )
              ),
              h(
                'ol.pt-rptabs-plot',
                { 'aria-hidden': 'true' },
                WEEK.map(function (d) {
                  return h(
                    'li',
                    h(
                      'div.pt-rptabs-pair',
                      h('span.pt-rptabs-bar.pt-rptabs-h' + d[1]),
                      h('span.pt-rptabs-bar.pt-rptabs-then.pt-rptabs-h' + d[2])
                    ),
                    h('span.pt-rptabs-day', d[0])
                  );
                })
              ),
              h(
                'p.pt-rptabs-note',
                both(
                  'كل أيام الأسبوع أعلى من أكتوبر؛ الجمعة الأعلى وزادت 11٪، ثم السبت والخميس.',
                  'Every day of the week is above October; Friday is the highest and grew 11%, then Saturday and Thursday.'
                )
              )
            ),
            h(
              'table.pt-rptabs-table',
              h('caption', both('المبيعات بالفرع، بالريال', 'Sales by branch, in SAR')),
              h(
                'thead',
                h(
                  'tr',
                  h('th', { scope: 'col' }, both('الفرع', 'Branch')),
                  COLS.map(function (c) {
                    return h('th.pt-rptabs-num', { scope: 'col' }, c);
                  })
                )
              ),
              h(
                'tbody',
                BY_BRANCH.map(function (r) {
                  return branchRow(r, false);
                })
              ),
              h('tfoot', branchRow([both('الإجمالي', 'Total'), 5412, 474830, 7240, 406600, 9], true))
            )
          )
        ),
        css:
          '.pt-rptabs' +
          BASE +
          '.pt-rptabs-head { display: grid; gap: var(--space-3); }\n' +
          '.pt-rptabs-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-rptabs-tools { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: end; gap: var(--space-2); }\n' +
          '.pt-rptabs-pick { display: grid; gap: 2px; min-inline-size: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-rptabs-pick select { inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 400; }\n' +
          '.pt-rptabs-export { grid-column: 1 / -1; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 700; }\n' +
          '.pt-rptabs-tabs { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rptabs-tab { min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rptabs-tab[aria-selected="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-rptabs-panel { display: grid; gap: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-rptabs-phead { display: grid; gap: 2px; }\n' +
          '.pt-rptabs-phead h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-rptabs-phead p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rptabs-compare { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          cardCss('.pt-rptabs-compare li')
            .replace('gap: var(--space-3)', 'gap: var(--space-1)')
            .replace('padding: var(--space-4)', 'padding: var(--space-3)') +
          '.pt-rptabs-compare li { justify-items: start; }\n' +
          '.pt-rptabs-compare p { margin: 0; }\n' +
          '.pt-rptabs-label, .pt-rptabs-then { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rptabs-then { font-family: var(--font-numerals); }\n' +
          '.pt-rptabs-now { font-family: var(--font-numerals); font-size: var(--font-size-lg); font-weight: 700; line-height: 1.3; }\n' +
          '.pt-rptabs-now small { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          deltaCss('pt-rptabs') +
          cardCss('.pt-rptabs-chart') +
          '.pt-rptabs-chart { margin: 0; }\n' +
          '.pt-rptabs-chart figcaption { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2) var(--space-4); }\n' +
          '.pt-rptabs-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rptabs-legend > span { display: inline-flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-rptabs-key { inline-size: 12px; block-size: 12px; border-radius: var(--radius-sm); background: var(--color-primary); }\n' +
          '.pt-rptabs-key-then, .pt-rptabs-bar.pt-rptabs-then { background: color-mix(in srgb, var(--color-primary) 30%, var(--color-surface)); }\n' +
          '.pt-rptabs-plot { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }\n' +
          '.pt-rptabs-plot li { display: grid; grid-template-rows: 150px auto; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-rptabs-pair { display: flex; align-items: flex-end; justify-content: center; gap: 2px; padding-inline: 2px; border-block-end: 1px solid var(--color-control-border); background-image: linear-gradient(var(--color-border) 1px, transparent 1px); background-size: 100% 25%; }\n' +
          '.pt-rptabs-bar { inline-size: 42%; max-inline-size: 24px; border-start-start-radius: var(--radius-sm); border-start-end-radius: var(--radius-sm); background: var(--color-primary); }\n' +
          sizeCss(
            'pt-rptabs',
            'h',
            'block-size',
            WEEK.reduce(function (a, d) {
              return a.concat([d[1], d[2]]);
            }, [])
          ) +
          '.pt-rptabs-day { font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n' +
          '.pt-rptabs-note { margin: 0; padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rptabs-table { display: block; border-collapse: collapse; }\n' +
          '.pt-rptabs-table caption { display: block; margin-block-end: var(--space-2); font-weight: 700; text-align: start; }\n' +
          '.pt-rptabs-table thead { display: none; }\n' +
          '.pt-rptabs-table tbody, .pt-rptabs-table tfoot { display: grid; gap: var(--space-2); }\n' +
          '.pt-rptabs-table tfoot { margin-block-start: var(--space-2); }\n' +
          '.pt-rptabs-table tr { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2) var(--space-3); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rptabs-table tr.pt-rptabs-total { border-color: var(--color-control-border); }\n' +
          '.pt-rptabs-table th[scope="row"] { grid-column: 1 / -1; text-align: start; }\n' +
          '.pt-rptabs-table td { display: grid; justify-items: start; font-family: var(--font-numerals); font-weight: 600; }\n' +
          '.pt-rptabs-table td::before { content: attr(data-label); font-family: var(--font-body); font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-rptabs { padding: var(--space-6); gap: var(--space-5); }\n  .pt-rptabs-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-4); }\n  .pt-rptabs-title { font-size: var(--font-size-2xl); }\n  .pt-rptabs-tools { display: flex; flex-wrap: wrap; }\n  .pt-rptabs-pick select { min-inline-size: 180px; }\n  .pt-rptabs-tabs { gap: var(--space-1); border-block-end: 1px solid var(--color-border); }\n  .pt-rptabs-tab { min-block-size: 44px; border: 0; border-block-end: 3px solid transparent; border-radius: 0; background: none; font-size: var(--font-size-base); }\n  .pt-rptabs-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); background: none; color: var(--color-on-surface); }\n  .pt-rptabs-compare { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  .pt-rptabs-now { font-size: var(--font-size-xl); }\n  .pt-rptabs-plot li { grid-template-rows: 200px auto; }\n  .pt-rptabs-table { display: table; inline-size: 100%; border-collapse: separate; border-spacing: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }\n  .pt-rptabs-table caption { display: table-caption; padding: var(--space-3) var(--space-4) 0; }\n  .pt-rptabs-table thead { display: table-header-group; }\n  .pt-rptabs-table tbody { display: table-row-group; }\n  .pt-rptabs-table tfoot { display: table-footer-group; }\n  .pt-rptabs-table tr { display: table-row; padding: 0; border: 0; border-radius: 0; background: none; }\n  .pt-rptabs-table th, .pt-rptabs-table td { display: table-cell; padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); text-align: end; vertical-align: middle; }\n  .pt-rptabs-table th:first-child { text-align: start; }\n  .pt-rptabs-table td::before { content: none; }\n  .pt-rptabs-table thead th { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n  .pt-rptabs-table tfoot th, .pt-rptabs-table tfoot td { border-block-end: 0; font-weight: 700; background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n}'
      },
      {
        id: 'sheet',
        name: both('ورقة جاهزة للطباعة', 'A sheet ready to print'),
        fit: both(
          'لتقرير يُسلَّم أو يُقدَّم كما هو: تقرير ضريبة القيمة المضافة لإقرار هيئة الزكاة، كشف أو ملخّص شهري',
          'For a report handed over or filed as it is: the VAT report for the ZATCA return, a statement or a monthly summary'
        ),
        layout: both(
          [
            'خارج الورقة في الأعلى: رابط الرجوع إلى «التقارير» في البداية، ومفاتيح «تنزيل PDF» (الرئيسي بلون الأساسي) و«Excel» و«طباعة» في النهاية.',
            'ثم الورقة نفسها بخلفية الصفحة وإطار رفيع وظل خفيف على أرضية أغمق قليلًا: في رأسها اسم المنشأة ورقمها الضريبي وسجلها التجاري، وشارة الحالة بكلمة («مسودة · لم يُقدَّم»)، ثم عنوان التقرير كبيرًا، ثم سطور الفترة والفرع وتاريخ الإعداد ومن أعدّه في شبكة من عمودين.',
            'ثم جدول بخطوط أفقية رفيعة (البند، المبلغ، الضريبة) مقسّم إلى مجموعات بعناوينها (المبيعات، المشتريات)، لكل مجموعة سطر إجمالي بخط عريض فوقه خط أغمق، والأرقام بخانتين عشريتين محاذاة إلى النهاية؛ في آخره سطر «صافي الضريبة المستحقة» بارز بخلفية خفيفة من لون الأساسي.',
            'تحته الملاحظات قائمة مرقّمة بخط صغير، ثم تذييل الورقة: من أين أُنشئت ورقم الصفحة.',
            'على الجوال: الورقة بعرض الشاشة وحشوة أصغر، والمفاتيح تلتف تحت رابط الرجوع؛ الجدول بثلاثة أعمدة فقط ونصوص البنود تلتف.',
            'من 768px: الورقة في الوسط بعرض نحو 760px وحشوة أوسع، وصف المفاتيح فوقها بالعرض نفسه، وسطور الفترة والفرع والإعداد في صف واحد من أربعة.'
          ],
          [
            'Outside the sheet at the top: a back link to «Reports» at the start, and the «Download PDF» (the main one, in the primary colour), «Excel» and «Print» keys at the end.',
            'Then the sheet itself on the page background with a thin border and a light shadow over a slightly darker ground: its head holds the business name, VAT number and commercial registration, and a status chip in words («Draft · not filed»), then the report title large, then the period, branch, date prepared and who prepared it in a two-column grid.',
            'Then a table with thin flat rules (item, amount, VAT) split into groups with their headings (sales, purchases), each group with a bold total row under a darker rule, the figures with two decimals aligned to the end; at its end a «Net VAT due» row stands out on a light tint of the primary colour.',
            'Under it the notes as a numbered list in small type, then the sheet’s footer: where it was made and the page number.',
            'On a phone: the sheet across the screen with smaller padding, and the keys wrap under the back link; the table has three columns only and the item texts wrap.',
            'From 768px: the sheet centred at about 760px wide with wider padding, the keys row above it at the same width, and the period, branch and preparation lines in one row of four.'
          ]
        ),
        tree: h(
          'main.pt-rpsheet',
          h(
            'div.pt-rpsheet-bar',
            h('a.pt-rpsheet-back', { href: '#' }, h('span', { 'aria-hidden': 'true' }, '‹'), TITLE),
            h(
              'div.pt-rpsheet-keys',
              h(
                'button.pt-rpsheet-pdf',
                { type: 'button' },
                h('span', { 'aria-hidden': 'true' }, '↓'),
                both('تنزيل PDF', 'Download PDF')
              ),
              h('button.pt-rpsheet-key', { type: 'button' }, both('Excel', 'Excel')),
              h('button.pt-rpsheet-key', { type: 'button' }, both('طباعة', 'Print'))
            )
          ),
          h(
            'article.pt-rpsheet-doc',
            { 'aria-labelledby': 'pt-rpsheet-title' },
            h(
              'header.pt-rpsheet-top',
              h(
                'div.pt-rpsheet-org',
                h('b', both('شركة أسواق النور للتجارة', 'Alnoor Markets Trading Co.')),
                h('span', both('الرقم الضريبي 310245678900003', 'VAT number 310245678900003')),
                h('span', both('السجل التجاري 1010587412', 'Commercial registration 1010587412'))
              ),
              h('span.pt-rpsheet-status', both('مسودة · لم يُقدَّم', 'Draft · not filed'))
            ),
            h('h1.pt-rpsheet-title', { id: 'pt-rpsheet-title' }, both('تقرير ضريبة القيمة المضافة', 'VAT report')),
            h(
              'dl.pt-rpsheet-meta',
              h('div', h('dt', both('الفترة', 'Period')), h('dd', both('1–30 نوفمبر 2026', '1–30 November 2026'))),
              h('div', h('dt', both('الفرع', 'Branch')), h('dd', both('كل الفروع (3)', 'All branches (3)'))),
              h(
                'div',
                h('dt', both('أُعدّ في', 'Prepared on')),
                h('dd', both('8 ديسمبر 2026، 10:24 ص', '8 December 2026, 10:24 AM'))
              ),
              h('div', h('dt', both('أعدّه', 'Prepared by')), h('dd', both('خالد الغامدي', 'Khalid Alghamdi')))
            ),
            h(
              'table.pt-rpsheet-table',
              h('caption.pt-rpsheet-sr', both('ضريبة المخرجات والمدخلات بالريال', 'Output and input VAT in SAR')),
              h(
                'thead',
                h(
                  'tr',
                  h('th', { scope: 'col' }, both('البند', 'Item')),
                  h('th.pt-rpsheet-num', { scope: 'col' }, both('المبلغ ر.س', 'Amount SAR')),
                  h('th.pt-rpsheet-num', { scope: 'col' }, both('الضريبة ر.س', 'VAT SAR'))
                )
              ),
              h(
                'tbody',
                VAT_ROWS.map(function (r) {
                  if (r[0] === 'group')
                    return h('tr.pt-rpsheet-group', h('th', { scope: 'colgroup', colspan: '3' }, r[1]));
                  return h(
                    r[0] === 'total' ? 'tr.pt-rpsheet-total' : 'tr',
                    h('th', { scope: 'row' }, r[1]),
                    h('td.pt-rpsheet-num', figure(r[2])),
                    h('td.pt-rpsheet-num', figure(r[3]))
                  );
                })
              ),
              h(
                'tfoot',
                h(
                  'tr.pt-rpsheet-due',
                  h('th', { scope: 'row', colspan: '2' }, both('صافي الضريبة المستحقة', 'Net VAT due')),
                  h('td.pt-rpsheet-num', '22,575.00')
                )
              )
            ),
            h(
              'section.pt-rpsheet-notes',
              { 'aria-labelledby': 'pt-rpsheet-notes-title' },
              h('h2', { id: 'pt-rpsheet-notes-title' }, both('ملاحظات', 'Notes')),
              h(
                'ol',
                h(
                  'li',
                  both(
                    'المبالغ بالريال السعودي، مقرّبة إلى أقرب هللة.',
                    'Amounts in Saudi riyals, rounded to the halala.'
                  )
                ),
                h(
                  'li',
                  both(
                    'خُصمت المرتجعات (7,240.00 ر.س شاملة الضريبة) من المبيعات الخاضعة للنسبة الأساسية.',
                    'Refunds (SAR 7,240.00 with VAT) are taken off the standard-rated sales.'
                  )
                ),
                h(
                  'li',
                  both(
                    'يُقدَّم الإقرار في بوابة هيئة الزكاة والضريبة والجمارك قبل 31 ديسمبر 2026.',
                    'File the return on the ZATCA portal before 31 December 2026.'
                  )
                )
              )
            ),
            h(
              'footer.pt-rpsheet-foot',
              h('span', both('أُنشئ من نظام نقاط البيع', 'Made by the point-of-sale system')),
              h('span', both('صفحة 1 من 1', 'Page 1 of 1'))
            )
          )
        ),
        css:
          '.pt-rpsheet' +
          BASE.replace(
            'var(--color-background); color',
            'color-mix(in srgb, var(--color-on-surface) 5%, var(--color-background)); color'
          ) +
          srCss('pt-rpsheet') +
          '.pt-rpsheet-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-rpsheet-back { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 44px; color: var(--color-accent-text); font-weight: 700; text-decoration: none; }\n' +
          '.pt-rpsheet-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rpsheet-pdf, .pt-rpsheet-key { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-rpsheet-pdf { border: 1px solid var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-rpsheet-key { border: 1px solid var(--color-control-border); background: var(--color-background); color: inherit; }\n' +
          '.pt-rpsheet-doc { box-sizing: border-box; display: grid; gap: var(--space-4); min-inline-size: 0; padding: var(--space-5) var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-md); }\n' +
          '.pt-rpsheet-top { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); padding-block-end: var(--space-3); border-block-end: 2px solid var(--color-on-surface); }\n' +
          '.pt-rpsheet-org { display: grid; gap: 2px; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-rpsheet-org b { font-family: var(--font-heading); font-size: var(--font-size-base); color: var(--color-on-surface); }\n' +
          '.pt-rpsheet-status { padding: 2px var(--space-2); border: 1px dashed var(--color-warning); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); font-size: var(--font-size-sm); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-rpsheet-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-rpsheet-meta { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-rpsheet-meta div { display: grid; }\n' +
          '.pt-rpsheet-meta dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rpsheet-meta dd { margin: 0; font-weight: 600; font-family: var(--font-numerals); }\n' +
          '.pt-rpsheet-table { inline-size: 100%; border-collapse: collapse; font-size: var(--font-size-sm); }\n' +
          '.pt-rpsheet-table th, .pt-rpsheet-table td { padding: var(--space-2) var(--space-1); text-align: start; vertical-align: top; border-block-end: 1px solid var(--color-border); font-weight: 400; }\n' +
          '.pt-rpsheet-table thead th { font-weight: 700; border-block-end: 1px solid var(--color-on-surface); white-space: nowrap; }\n' +
          '.pt-rpsheet-table .pt-rpsheet-num { text-align: end; font-family: var(--font-numerals); white-space: nowrap; font-variant-numeric: tabular-nums; }\n' +
          '.pt-rpsheet-group th { padding-block-start: var(--space-4); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-rpsheet-total th, .pt-rpsheet-total td { font-weight: 700; border-block-start: 1px solid var(--color-control-border); }\n' +
          '.pt-rpsheet-due th, .pt-rpsheet-due td { padding-block: var(--space-3); border-block-end: 0; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); font-size: var(--font-size-base); font-weight: 700; }\n' +
          '.pt-rpsheet-due th { padding-inline-start: var(--space-3); }\n' +
          '.pt-rpsheet-due td { padding-inline-end: var(--space-3); }\n' +
          '.pt-rpsheet-notes h2 { margin: 0 0 var(--space-1); font-size: var(--font-size-sm); }\n' +
          '.pt-rpsheet-notes ol { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rpsheet-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-rpsheet { grid-template-columns: minmax(0, 760px); justify-content: center; padding: var(--space-6); gap: var(--space-5); }\n  .pt-rpsheet-doc { gap: var(--space-5); padding: var(--space-7) var(--space-7) var(--space-6); }\n  .pt-rpsheet-title { font-size: var(--font-size-2xl); }\n  .pt-rpsheet-meta { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  .pt-rpsheet-table { font-size: var(--font-size-base); }\n  .pt-rpsheet-table th, .pt-rpsheet-table td { padding: var(--space-2) var(--space-3); }\n}'
      }
    ]
  };
});
