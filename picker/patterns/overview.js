/*
 * Pattern «Overview dashboard» (catalog plan, phase 3, batch 4, 2026-12-08): the first screen of a work tool, where
 * the numbers and what waits are seen at a glance: a CRM's pipeline and quota, a delivery operation's orders and late
 * ones, a shop's sales today and low stock, an HR home, a store's, a course platform's or an event organizer's
 * dashboard, a seller centre, a property advertiser's week. Three forms: the numbers first, a main column with an
 * alerts column, what waits for you first. Each form is its markup (a tree that js/core/patterns.js draws and writes
 * out), its CSS in the identity's variables and its layout in words. Small screens first; the second layout starts
 * at 768px. Charts are plain markup: a bar's height is a class, the plot is hidden from screen readers and a line of
 * text under it says what it shows.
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
  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function sar(n) {
    return both(fmt(n) + ' ر.س', 'SAR ' + fmt(n));
  }
  // A number with its unit in a smaller type after it.
  function value(c, num, unit) {
    return h('p.' + c + '-value', num, unit ? h('span.' + c + '-unit', unit) : null);
  }
  var RIYAL = both('ر.س', 'SAR');
  // A change against the period before: an arrow and a word, never the colour alone; whether it is good sets the tint
  // (fewer days in the sales cycle is good, more refunds is not).
  function delta(c, up, amount, good) {
    return h(
      'span.' + c + '-delta.' + c + (good ? '-good' : '-bad'),
      h('span.' + c + '-arrow', { 'aria-hidden': 'true' }, up ? '↑' : '↓'),
      both((up ? 'ارتفع ' : 'انخفض ') + amount.ar, (up ? 'Up ' : 'Down ') + amount.en)
    );
  }
  function pct(n) {
    return both(n + '٪', n + '%');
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
  // One class per size a chart uses: .c-h62 { block-size: 62%; } (heights), .c-w80 (widths), .c-at40 (a marker's place).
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
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: break-word; }\n';
  function cardCss(sel) {
    return (
      sel +
      ' { display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n'
    );
  }
  function avCss(c, size) {
    return (
      '.' +
      c +
      '-av { flex: none; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); font-weight: 700; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-tint-b { background: color-mix(in srgb, var(--color-secondary) 20%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-tint-c { background: color-mix(in srgb, var(--color-success) 18%, var(--color-surface)); }\n'
    );
  }

  /* ---------- the numbers first (a CRM's quarter) ---------- */
  var TEAMS = [
    both('كل الفرق', 'All teams'),
    both('الرياض', 'Riyadh'),
    both('جدة', 'Jeddah'),
    both('الدمام', 'Dammam')
  ];
  // label, number, unit, the line under it, up, change, good
  var TILES = [
    [
      both('قيمة الصفقات المفتوحة', 'Open pipeline'),
      both('4.26', '4.26M'),
      both('مليون ر.س', 'SAR'),
      both('المرجّحة باحتمال الفوز: 1.71 مليون', 'Weighted by likelihood: 1.71M'),
      true,
      pct(8),
      true
    ],
    [
      both('المكسوب هذا الربع', 'Won this quarter'),
      both('1.37', '1.37M'),
      both('مليون ر.س', 'SAR'),
      both('من حصة 1.68 مليون', 'Of a 1.68M quota'),
      true,
      pct(12),
      true
    ],
    [both('نسبة الفوز', 'Win rate'), both('31٪', '31%'), null, null, false, both('نقطتين', '2 pts'), false],
    [both('متوسط الصفقة', 'Average deal'), both('46,500', '46,500'), RIYAL, null, true, pct(5), true],
    [
      both('دورة البيع', 'Sales cycle'),
      both('38', '38'),
      both('يومًا', 'days'),
      null,
      false,
      both('3 أيام', '3 days'),
      true
    ]
  ];
  function kpiTile(t, i) {
    return h(
      i ? 'li.pt-okpi-tile' : 'li.pt-okpi-tile.pt-okpi-lead',
      h('p.pt-okpi-label', t[0]),
      value('pt-okpi', t[1], t[2]),
      t[3] ? h('p.pt-okpi-sub', t[3]) : null,
      h('p.pt-okpi-change', delta('pt-okpi', t[4], t[5], t[6]), h('span', both('عن الربع الماضي', 'vs last quarter')))
    );
  }
  // Revenue by month (thousands of SAR) against the monthly target; December so far. The scale tops at 700.
  var MONTHS = [
    [both('يوليو', 'Jul'), 70, 74],
    [both('أغسطس', 'Aug'), 76, 74],
    [both('سبتمبر', 'Sep'), 72, 77],
    [both('أكتوبر', 'Oct'), 87, 80],
    [both('نوفمبر', 'Nov'), 84, 80],
    [both('ديسمبر', 'Dec'), 24, 80]
  ];
  var REPS = [
    [
      both('فهد العتيبي', 'Fahad Alotaibi'),
      both('ف', 'F'),
      '',
      both('الرياض · 14 صفقة', 'Riyadh · 14 deals'),
      412000,
      124
    ],
    [
      both('نورة الشهري', 'Noura Alshehri'),
      both('ن', 'N'),
      'b',
      both('جدة · 11 صفقة', 'Jeddah · 11 deals'),
      356500,
      107
    ],
    [
      both('عبدالله الحربي', 'Abdullah Alharbi'),
      both('ع', 'A'),
      'c',
      both('الرياض · 9 صفقات', 'Riyadh · 9 deals'),
      298000,
      92
    ],
    [both('ريم الدوسري', 'Reem Aldosari'), both('ر', 'R'), '', both('الدمام · 6 صفقات', 'Dammam · 6 deals'), 187500, 71]
  ];
  function rep(r, i) {
    return h(
      'li',
      h('span.pt-okpi-pos', String(i + 1)),
      h('span.pt-okpi-av' + (r[2] ? '.pt-okpi-tint-' + r[2] : ''), { 'aria-hidden': 'true' }, r[1]),
      h('div.pt-okpi-who', h('a', { href: '#' }, r[0]), h('span', r[3])),
      h('span.pt-okpi-won', sar(r[4])),
      h(
        'div.pt-okpi-meter',
        h('span.pt-okpi-track', { 'aria-hidden': 'true' }, h('span.pt-okpi-fill.pt-okpi-w' + Math.min(r[5], 100))),
        h('span', both(r[5] + '٪ من الحصة', r[5] + '% of quota'))
      )
    );
  }
  // What needs doing: the flag is a word, its dot only adds the colour.
  var TODO = [
    [
      'late',
      both('متأخرة', 'Overdue'),
      both('مجموعة الرواد للمقاولات · عقد صيانة سنوي', 'Alrowad Contracting Group · yearly upkeep contract'),
      both('الاتصال كان أمس · سارة القحطاني', 'The call was due yesterday · Sara Alqahtani'),
      both('متابعة', 'Follow up')
    ],
    [
      'soon',
      both('ينتهي اليوم', 'Ends today'),
      both('مستشفى الأمل التخصصي · عرض سعر 128,000 ر.س', 'Alamal Specialist Hospital · SAR 128,000 quote'),
      both('ينتهي العرض 11:59 م · فهد العتيبي', 'The quote ends at 11:59 PM · Fahad Alotaibi'),
      both('تمديد', 'Extend')
    ],
    [
      'new',
      both('بلا مسؤول', 'Unassigned'),
      both('3 عملاء محتملين جدد من الموقع', '3 new leads from the website'),
      both('وصلت بين 9 و11 ص', 'Came in between 9 and 11 AM'),
      both('توزيع', 'Assign')
    ],
    [
      'idle',
      both('بلا نشاط', 'Idle'),
      both('شركة نخبة الخليج للتجارة · توريد أجهزة', 'Gulf Elite Trading · device supply'),
      both('لا نشاط منذ 21 يومًا · ريم الدوسري', 'No activity for 21 days · Reem Aldosari'),
      both('فتح', 'Open')
    ]
  ];
  function todo(t) {
    return h(
      'li',
      h(
        'div.pt-okpi-what',
        h('span.pt-okpi-flag.pt-okpi-is-' + t[0], t[1]),
        h('a', { href: '#' }, t[2]),
        h('span.pt-okpi-note', t[3])
      ),
      h('button.pt-okpi-act', { type: 'button' }, t[4])
    );
  }
  var FLAGS = { late: 'danger', soon: 'warning', new: 'info', idle: 'neutral' };
  function flagCss(c) {
    var out =
      '.' +
      c +
      '-flag { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-flag::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: currentColor; }\n';
    Object.keys(FLAGS).forEach(function (k) {
      var v = FLAGS[k] === 'neutral' ? 'var(--color-muted-text)' : 'var(--color-' + FLAGS[k] + ')';
      out += '.' + c + '-is-' + k + '::before { background: ' + v + '; }\n';
    });
    return out;
  }

  /* ---------- a main column and an alerts column (a shop's day) ---------- */
  var BRANCHES = [
    both('كل الفروع', 'All branches'),
    both('الرياض – العليا', 'Riyadh – Olaya'),
    both('جدة – التحلية', 'Jeddah – Tahlia'),
    both('الدمام – الشاطئ', 'Dammam – Shatea')
  ];
  var TODAY = [
    [both('المبيعات', 'Sales'), both('18,420', '18,420'), RIYAL, true, pct(6), true],
    [both('الإيصالات', 'Receipts'), both('214', '214'), null, true, pct(4), true],
    [both('متوسط السلة', 'Average basket'), both('86', '86'), RIYAL, true, pct(2), true],
    [both('المرتجعات', 'Refunds'), both('640', '640'), RIYAL, true, both('3 عمليات', '3 refunds'), false]
  ];
  // Sales by hour, 9 AM to 10 PM, in % of a 7,000 SAR scale: today so far (till 4 PM), and the same Tuesday last week.
  var HOURS = [
    [both('9ص', '9a'), 14, 16],
    [null, 23, 22],
    [both('11ص', '11a'), 30, 29],
    [null, 27, 28],
    [both('1م', '1p'), 42, 37],
    [null, 55, 50],
    [both('3م', '3p'), 71, 66],
    [null, null, 61],
    [both('5م', '5p'), null, 56],
    [null, null, 69],
    [both('7م', '7p'), null, 89],
    [null, null, 99],
    [both('9م', '9p'), null, 80],
    [null, null, 44]
  ];
  var LOW = [
    [
      both('حليب المراعي كامل الدسم 2 لتر', 'Almarai full-fat milk 2 L'),
      both('بقي 6 · حد الطلب 24', '6 left · reorder at 24')
    ],
    [
      both('أرز بسمتي الوليمة 5 كجم', 'Alwalimah basmati rice 5 kg'),
      both('بقي 4 · حد الطلب 15', '4 left · reorder at 15')
    ],
    [both('مناديل فاين 200 منديل', 'Fine tissues, 200 sheets'), both('نفد في العليا', 'Out of stock in Olaya')]
  ];
  var WAITS = [
    [both('تحويلات للاستلام', 'Transfers to receive'), '2', null],
    [both('أوامر شراء متأخرة', 'Late purchase orders'), '1', both('متأخر يومين', '2 days late')],
    [both('جرد بانتظار الاعتماد', 'Counts awaiting approval'), '3', null]
  ];
  var SHIFTS = [
    [
      both('ماجد القرني', 'Majed Alqarni'),
      both('م', 'M'),
      '',
      both('العليا · صندوق 1', 'Olaya · till 1'),
      both('8:00 ص', '8:00 AM')
    ],
    [
      both('هيا السبيعي', 'Haya Alsubaie'),
      both('ه', 'H'),
      'b',
      both('التحلية · صندوق 2', 'Tahlia · till 2'),
      both('12:00 م', '12:00 PM')
    ],
    [
      both('تركي الزهراني', 'Turki Alzahrani'),
      both('ت', 'T'),
      'c',
      both('الشاطئ · صندوق 1', 'Shatea · till 1'),
      both('2:00 م', '2:00 PM')
    ]
  ];

  /* ---------- what waits for you first (an HR home) ---------- */
  // kind, count, rows: name, initial, tint, what, how long it has waited, whether it is late
  var QUEUE = [
    [
      both('طلبات الإجازة', 'Leave requests'),
      4,
      [
        [
          both('خالد الغامدي', 'Khalid Alghamdi'),
          both('خ', 'K'),
          '',
          both('إجازة سنوية · 13–17 ديسمبر · 5 أيام', 'Annual leave · 13–17 Dec · 5 days'),
          both('ينتظر 4 أيام', 'Waiting 4 days'),
          true
        ],
        [
          both('لمى العنزي', 'Lama Alanazi'),
          both('ل', 'L'),
          'b',
          both('إجازة مرضية · 7–8 ديسمبر · تقرير مرفق', 'Sick leave · 7–8 Dec · report attached'),
          both('ينتظر يومين', 'Waiting 2 days'),
          false
        ]
      ],
      both('اعتماد', 'Approve')
    ],
    [
      both('مطالبات المصروفات', 'Expense claims'),
      3,
      [
        [
          both('سعد المطيري', 'Saad Almutairi'),
          both('س', 'S'),
          'c',
          both('سفر عمل إلى جدة · 1,240 ر.س', 'Work trip to Jeddah · SAR 1,240'),
          both('ينتظر 3 أيام', 'Waiting 3 days'),
          true
        ]
      ],
      both('اعتماد', 'Approve')
    ],
    [
      both('طلبات الخطابات', 'Letter requests'),
      2,
      [
        [
          both('أمل الحربي', 'Amal Alharbi'),
          both('أ', 'A'),
          'b',
          both('خطاب تعريف بالراتب للبنك', 'Salary letter for a bank'),
          both('منذ أمس', 'Since yesterday'),
          false
        ]
      ],
      both('إصدار', 'Issue')
    ]
  ];
  function queueGroup(g) {
    var more = g[1] - g[2].length;
    return h(
      'section.pt-oqueue-group',
      h('h3', h('span', g[0]), h('span.pt-oqueue-badge', String(g[1]))),
      h(
        'ul',
        g[2].map(function (r) {
          return h(
            r[5] ? 'li.pt-oqueue-row.pt-oqueue-old' : 'li.pt-oqueue-row',
            h('span.pt-oqueue-av' + (r[2] ? '.pt-oqueue-tint-' + r[2] : ''), { 'aria-hidden': 'true' }, r[1]),
            h(
              'div.pt-oqueue-what',
              h('a', { href: '#' }, r[0]),
              h('span', r[3]),
              h('span.pt-oqueue-age', r[5] ? h('b.pt-oqueue-late', both('متأخر', 'Late')) : null, r[4])
            ),
            h('button.pt-oqueue-go', { type: 'button' }, g[3])
          );
        })
      ),
      more > 0
        ? h(
            'a.pt-oqueue-rest',
            { href: '#' },
            both(
              more === 1 ? 'وطلب آخر' : more === 2 ? 'وطلبان آخران' : 'و' + more + ' طلبات أخرى',
              'And ' + more + ' more'
            )
          )
        : null
    );
  }
  var HR_NUMS = [
    [both('الموظفون', 'Headcount'), '248', null],
    [both('انضموا هذا الشهر', 'Joined this month'), '6', null],
    [both('غادروا هذا الشهر', 'Left this month'), '2', null],
    [both('تنتهي تجربتهم خلال 30 يومًا', 'Probation ends in 30 days'), '4', null],
    [both('وثائق قرب انتهائها', 'Documents near expiry'), '7', both('إقامات وجوازات', 'Iqamas and passports')]
  ];
  var OFF = [
    [
      both('منيرة القحطاني', 'Munira Alqahtani'),
      both('م', 'M'),
      '',
      both('إجازة سنوية · حتى الخميس', 'Annual leave · till Thursday')
    ],
    [both('بندر الشمري', 'Bandar Alshammari'), both('ب', 'B'), 'b', both('إجازة مرضية · اليوم', 'Sick leave · today')],
    [
      both('جود السالم', 'Joud Alsalem'),
      both('ج', 'J'),
      'c',
      both('إجازة زواج · من الأحد', 'Marriage leave · from Sunday')
    ]
  ];

  return {
    id: 'overview',
    forms: [
      {
        id: 'kpis',
        name: both('الأرقام أولًا', 'Numbers first'),
        fit: both(
          'للوحة يُقرأ فيها الأداء: صفقات فريق المبيعات وحصته، طلبات التوصيل ونسبة ما وصل في وقته',
          'For a dashboard read for performance: a sales team’s pipeline and quota, delivery orders and the share on time'
        ),
        layout: both(
          [
            'في الأعلى العنوان والفترة تحتها بخط صغير، وزر «تصدير التقرير» (ملف Excel أو PDF بالتصفية الظاهرة) في نهاية الصف؛ تحتهما مبدّل النطاق (كل الفرق، الرياض، جدة، الدمام) أزرارًا متلاصقة، المختار منها مرفوع بظل وخط عريض، ويصفّي الصفحة كلها.',
            'ثم صف من خمس بطاقات أرقام: اسم الرقم بخط صغير، ثم الرقم كبيرًا ووحدته بخط أصغر بعده، ثم شارة التغير عن الفترة السابقة بسهم (↑ أو ↓) وكلمة («ارتفع 12٪»، «انخفض نقطتين»)، أخضر حين يكون التغير جيدًا وأحمر حين يكون سيئًا، فالكلمة لا اللون تحمل المعنى.',
            'ثم بطاقة الرسم الرئيسي بعرض الصفحة: عنوانه ووحدة أرقامه بخط صغير ومفتاح الألوان في سطره، ثم أعمدة لكل شهر بجانب عمود الهدف، والشهر الجاري بلون أفتح لأنه لم يكتمل، وأرقام المقياس في البداية؛ الرسم مخفي عن قارئ الشاشة وتحته سطر نصي يقول ما يظهره.',
            'ثم بطاقتان: ترتيب (المندوبون بالمكسوب مقابل الحصة: الترتيب، الحرف الأول، الاسم رابطًا لصفقاته، المبلغ، وشريط الحصة ونسبتها مكتوبة) وقائمة «يحتاج إجراء» (في كل بند كلمة حالة بنقطة ملونة: «متأخرة»، «ينتهي اليوم»، «بلا مسؤول»، ثم ما هو ومن يخصه، وزر إجراء واحد في النهاية).',
            'على الجوال: عمود واحد، والبطاقات رقمان في كل صف والرقم الأول بعرض الصف كله؛ الرسم يتّسع للشاشة دون تمرير جانبي.',
            'من 768px: الأرقام الخمسة في صف واحد، والرسم أطول، والبطاقتان جنبًا إلى جنب بعرضين متساويين؛ أقسام الشاشة الأخرى (قوس الحصة، مصادر العملاء، خريطة المناطق) بطاقات بالشكل نفسه تحت الرسم.'
          ],
          [
            'At the top the title with the period under it in small type, and an «Export the report» key (an Excel or PDF file with the shown filter) at the end of the row; under them the scope switch (All teams, Riyadh, Jeddah, Dammam) as joined keys, the chosen one raised with a shadow and bold type, filtering the whole page.',
            'Then a row of five number tiles: the name of the number in small type, then the number large with its unit smaller after it, then a chip with the change against the period before as an arrow (↑ or ↓) and a word («Up 12%», «Down 2 pts»), green when the change is good and red when it is bad, so the word, not the colour, carries the meaning.',
            'Then the main chart card across the page: its title with the unit of its figures in small type and the colour key on one line, then bars for each month beside a target bar, the current month in a lighter tint as it is not over, and the scale figures at the start; the plot is hidden from screen readers and a line of text under it says what it shows.',
            'Then two cards: a ranking (reps by won against quota: the rank, an initial, the name as a link to their deals, the amount, and a quota bar with its share written out) and a «Needs action» list (each item has a status word with a coloured dot: «Overdue», «Ends today», «Unassigned», then what it is and whose, and one action key at the end).',
            'On a phone: one column, the tiles two to a row with the first tile across the whole row; the chart fits the screen with no sideways scrolling.',
            'From 768px: the five tiles in one row, the chart taller, and the two cards side by side at equal widths; the screen’s other sections (a quota gauge, where leads come from, a map of areas) are cards of the same shape under the chart.'
          ]
        ),
        tree: h(
          'main.pt-okpi',
          h(
            'header.pt-okpi-head',
            h(
              'div',
              h('h1.pt-okpi-title', both('نظرة عامة', 'Overview')),
              h('p.pt-okpi-period', both('الربع الرابع 2026 · حتى الثلاثاء 8 ديسمبر', 'Q4 2026 · up to Tue 8 Dec'))
            ),
            h(
              'button.pt-okpi-export',
              { type: 'button', 'aria-haspopup': 'menu' },
              h('span', { 'aria-hidden': 'true' }, '↓'),
              both('تصدير التقرير', 'Export the report')
            )
          ),
          h(
            'div.pt-okpi-scope',
            { role: 'group', 'aria-label': both('الفريق', 'Team') },
            TEAMS.map(function (t, i) {
              return h('button', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, t);
            })
          ),
          h('ul.pt-okpi-tiles', { 'aria-label': both('أرقام الربع', 'The quarter’s numbers') }, TILES.map(kpiTile)),
          h(
            'section.pt-okpi-chart',
            { 'aria-labelledby': 'pt-okpi-chart-title' },
            h(
              'div.pt-okpi-chead',
              h(
                'h2',
                { id: 'pt-okpi-chart-title' },
                both('الإيراد بالشهر مقابل الهدف', 'Revenue by month against target'),
                h('span.pt-okpi-hunit', both('بآلاف الريالات', 'SAR thousands'))
              ),
              h(
                'ul.pt-okpi-legend',
                h('li', h('span.pt-okpi-key.pt-okpi-bar'), both('الإيراد', 'Revenue')),
                h('li', h('span.pt-okpi-key.pt-okpi-part'), both('حتى اليوم', 'So far')),
                h('li', h('span.pt-okpi-key.pt-okpi-goal'), both('الهدف', 'Target'))
              )
            ),
            h(
              'div.pt-okpi-plot',
              { 'aria-hidden': 'true' },
              h('div.pt-okpi-scale', h('span', '700'), h('span', '350'), h('span', '0')),
              h(
                'ol.pt-okpi-bars',
                MONTHS.map(function (m, i) {
                  return h(
                    'li.pt-okpi-col',
                    h(
                      'div.pt-okpi-pair',
                      h('span.pt-okpi-bar.pt-okpi-h' + m[1] + (i === MONTHS.length - 1 ? '.pt-okpi-part' : '')),
                      h('span.pt-okpi-goal.pt-okpi-h' + m[2])
                    ),
                    h('span.pt-okpi-mon', m[0])
                  );
                })
              )
            ),
            h(
              'p.pt-okpi-summary',
              both(
                'أعلى شهر أكتوبر بـ 612 ألف ر.س، فوق هدفه بـ 9٪؛ سبتمبر وحده دون الهدف. ديسمبر حتى اليوم 168 ألفًا من هدف 560 ألفًا.',
                'The best month is October at SAR 612K, 9% above its target; only September fell short. December so far: 168K of a 560K target.'
              )
            )
          ),
          h(
            'div.pt-okpi-cards',
            h(
              'section.pt-okpi-card',
              { 'aria-labelledby': 'pt-okpi-rank-title' },
              h(
                'div.pt-okpi-chd',
                h('h2', { id: 'pt-okpi-rank-title' }, both('ترتيب المندوبين', 'Reps’ ranking')),
                h('a.pt-okpi-more', { href: '#' }, both('كل الفريق', 'Whole team'))
              ),
              h('ol.pt-okpi-rank', REPS.map(rep))
            ),
            h(
              'section.pt-okpi-card',
              { 'aria-labelledby': 'pt-okpi-todo-title' },
              h(
                'div.pt-okpi-chd',
                h('h2', { id: 'pt-okpi-todo-title' }, both('يحتاج إجراء', 'Needs action')),
                h('span.pt-okpi-count', both('4 بنود', '4 items'))
              ),
              h('ul.pt-okpi-todo', TODO.map(todo))
            )
          )
        ),
        css:
          '.pt-okpi' +
          BASE +
          '.pt-okpi-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-okpi-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-okpi-period { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-okpi-export { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-okpi-scope { justify-self: start; display: flex; flex-wrap: wrap; gap: var(--space-1); padding: var(--space-1); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }\n' +
          '.pt-okpi-scope button { min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid transparent; border-radius: var(--radius-sm); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-okpi-scope [aria-pressed="true"] { background: var(--color-background); border-color: var(--color-border); color: var(--color-on-surface); font-weight: 700; box-shadow: var(--shadow-sm); }\n' +
          '.pt-okpi-tiles { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          cardCss('.pt-okpi-tile').replace('gap: var(--space-3)', 'gap: var(--space-1)') +
          '.pt-okpi-lead { grid-column: 1 / -1; }\n' +
          '.pt-okpi-label, .pt-okpi-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-okpi-value { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-xl); font-weight: 700; line-height: 1.25; }\n' +
          '.pt-okpi-unit { margin-inline-start: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-okpi-change { margin: var(--space-1) 0 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          deltaCss('pt-okpi') +
          cardCss('.pt-okpi-chart') +
          '.pt-okpi-chead, .pt-okpi-chd { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2) var(--space-4); }\n' +
          '.pt-okpi-chart h2, .pt-okpi-card h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-okpi-hunit { margin-inline-start: var(--space-2); font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-okpi-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-okpi-legend li { display: inline-flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-okpi-legend .pt-okpi-key { inline-size: 12px; block-size: 12px; max-inline-size: none; border-radius: var(--radius-sm); }\n' +
          '.pt-okpi-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: var(--space-2); }\n' +
          '.pt-okpi-scale { display: flex; flex-direction: column; justify-content: space-between; block-size: 160px; font-size: var(--font-size-sm); line-height: 1; color: var(--color-muted-text); font-family: var(--font-numerals); text-align: end; white-space: nowrap; }\n' +
          '.pt-okpi-bars { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); }\n' +
          '.pt-okpi-col { display: grid; grid-template-rows: 160px auto; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-okpi-pair { display: flex; align-items: flex-end; justify-content: center; gap: 3px; padding-inline: 2px; border-block-end: 1px solid var(--color-control-border); background-image: linear-gradient(var(--color-border) 1px, transparent 1px); background-size: 100% 50%; }\n' +
          '.pt-okpi-bar, .pt-okpi-goal { inline-size: 40%; max-inline-size: 20px; border-start-start-radius: var(--radius-sm); border-start-end-radius: var(--radius-sm); }\n' +
          '.pt-okpi-bar { background: var(--color-primary); }\n' +
          '.pt-okpi-bar.pt-okpi-part, .pt-okpi-key.pt-okpi-part { background: color-mix(in srgb, var(--color-primary) 40%, var(--color-surface)); }\n' +
          '.pt-okpi-goal { background: color-mix(in srgb, var(--color-on-surface) 18%, var(--color-surface)); }\n' +
          sizeCss(
            'pt-okpi',
            'h',
            'block-size',
            MONTHS.reduce(function (a, m) {
              return a.concat([m[1], m[2]]);
            }, [])
          ) +
          '.pt-okpi-mon { font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n' +
          '.pt-okpi-summary { margin: 0; padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-okpi-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }\n' +
          cardCss('.pt-okpi-card') +
          '.pt-okpi-more { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-okpi-count { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-okpi-rank, .pt-okpi-todo { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-okpi-rank li { display: grid; grid-template-columns: 16px 36px minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-2); row-gap: var(--space-1); padding-block: var(--space-3); }\n' +
          '.pt-okpi-rank li + li, .pt-okpi-todo li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-okpi-pos { font-family: var(--font-numerals); font-weight: 700; color: var(--color-muted-text); text-align: center; }\n' +
          avCss('pt-okpi', 36) +
          '.pt-okpi-who { display: grid; min-inline-size: 0; }\n' +
          '.pt-okpi-who a { color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '.pt-okpi-who span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-okpi-won { font-family: var(--font-numerals); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-okpi-meter { grid-column: 3 / -1; display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-okpi-track { flex: 1; block-size: 6px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); overflow: hidden; }\n' +
          '.pt-okpi-fill { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }\n' +
          sizeCss(
            'pt-okpi',
            'w',
            'inline-size',
            REPS.map(function (r) {
              return Math.min(r[5], 100);
            })
          ) +
          '.pt-okpi-todo li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); padding-block: var(--space-3); }\n' +
          '.pt-okpi-what { display: grid; justify-items: start; gap: 2px; min-inline-size: 0; }\n' +
          '.pt-okpi-what a { color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '.pt-okpi-note { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          flagCss('pt-okpi') +
          '.pt-okpi-act { min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-background); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
          '@media (min-width: 768px) {\n  .pt-okpi { padding: var(--space-6); gap: var(--space-5); }\n  .pt-okpi-title { font-size: var(--font-size-2xl); }\n  .pt-okpi-tiles { grid-template-columns: repeat(5, minmax(0, 1fr)); }\n  .pt-okpi-lead { grid-column: auto; }\n  .pt-okpi-chart { padding: var(--space-5); }\n  .pt-okpi-scale { block-size: 220px; }\n  .pt-okpi-col { grid-template-rows: 220px auto; }\n  .pt-okpi-bar, .pt-okpi-goal { max-inline-size: 28px; }\n  .pt-okpi-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }\n}'
      },
      {
        id: 'split',
        name: both('عمود رئيسي وعمود تنبيهات', 'Main column and an alerts column'),
        fit: both(
          'ليوم عمل فيه ما ينقص ويتأخر: مبيعات فرع اليوم ومخزونه، طلبات تشغيل حيّة',
          'For a working day with things running low or late: a branch’s sales and stock today, live operations'
        ),
        layout: both(
          [
            'في الأعلى العنوان واليوم ووقت آخر تحديث بخط صغير، ومبدّل الفرع (قائمة: كل الفروع أو فرع واحد) بتسميته في نهاية الصف.',
            'العمود الرئيسي: أرقام اليوم في أربع بطاقات (المبيعات، الإيصالات، متوسط السلة، المرتجعات)، في كل بطاقة الرقم وتغيره عن اليوم نفسه من الأسبوع الماضي بسهم وكلمة؛ ثم رسم المبيعات بالساعة: عمود لكل ساعة لليوم حتى الآن، وعلامة أفقية رفيعة لليوم نفسه من الأسبوع الماضي، والساعات التالية علامة فقط؛ تحته سطر نصي يلخّصه؛ ثم الورديات المفتوحة صفوفًا (الكاشير، الفرع والصندوق، وقت الفتح).',
            'عمود التنبيهات (نحو 320px) في نهاية الصفحة، يبقى ظاهرًا عند التمرير: بطاقة «منخفض المخزون» بعدد ما فيها، وفي كل صف المنتج وما بقي منه وحد الطلب وزر «اطلب» من المورّد؛ ثم بطاقة «بانتظارك» بصفوف لها عدد في شارة (تحويلات للاستلام، أوامر شراء متأخرة مع كلمة «متأخر»، جرد بانتظار الاعتماد) والصف كله رابط.',
            'على الجوال: عمود واحد، والتنبيهات تأتي بعد الأرقام مباشرة وقبل الرسم؛ الأرقام اثنان في كل صف، والرسم يتّسع للشاشة دون تمرير جانبي.',
            'من 768px: عمودان، الرئيسي مرن والتنبيهات 320px ثابتة في مكانها أعلى الشاشة، والأرقام الأربعة في صف واحد؛ أقسام الشاشة الأخرى بطاقات في العمود الرئيسي تحت الورديات.'
          ],
          [
            'At the top the title with the day and the last update time in small type, and the branch switcher (a list: all branches or one branch) with its label at the end of the row.',
            'The main column: today’s numbers in four tiles (sales, receipts, average basket, refunds), each with the number and its change against the same day last week as an arrow and a word; then the sales-by-hour chart: a bar for each hour of today so far, a thin flat mark for the same day last week, and the hours still to come as a mark only, with a line of text under it summing it up; then the open shifts as rows (cashier, branch and till, opening time).',
            'The alerts column (about 320px) at the end of the page, which stays in view while scrolling: a «Low in stock» card with its count, each row the product, what is left, the reorder point and an «Order» key to the supplier; then a «Waiting for you» card with rows that have a count in a chip (transfers to receive, late purchase orders with the word «late», counts awaiting approval), each row a link.',
            'On a phone: one column, and the alerts come right after the numbers, before the chart; the numbers two to a row, and the chart fits the screen with no sideways scrolling.',
            'From 768px: two columns, the main one flexible and the alerts 320px fixed in place at the top of the screen, the four numbers in one row; the screen’s other sections are cards in the main column under the shifts.'
          ]
        ),
        tree: h(
          'main.pt-osplit',
          h(
            'header.pt-osplit-head',
            h(
              'div',
              h('h1.pt-osplit-title', both('نظرة عامة', 'Overview')),
              h(
                'p.pt-osplit-when',
                both('الثلاثاء 8 ديسمبر · آخر تحديث 4:05 م', 'Tuesday 8 December · updated 4:05 PM')
              )
            ),
            h(
              'label.pt-osplit-branch',
              h('span', both('الفرع', 'Branch')),
              h(
                'select',
                BRANCHES.map(function (b, i) {
                  return h('option', i ? {} : { selected: '' }, b);
                })
              )
            )
          ),
          h(
            'section.pt-osplit-today',
            { 'aria-labelledby': 'pt-osplit-today-title' },
            h('h2.pt-osplit-sr', { id: 'pt-osplit-today-title' }, both('أرقام اليوم', 'Today’s numbers')),
            h(
              'ul.pt-osplit-tiles',
              TODAY.map(function (t) {
                return h(
                  'li.pt-osplit-tile',
                  h('p.pt-osplit-label', t[0]),
                  value('pt-osplit', t[1], t[2]),
                  h(
                    'p.pt-osplit-change',
                    delta('pt-osplit', t[3], t[4], t[5]),
                    h('span', both('عن الثلاثاء الماضي', 'vs last Tuesday'))
                  )
                );
              })
            )
          ),
          h(
            'aside.pt-osplit-side',
            { 'aria-label': both('تنبيهات وما ينتظر', 'Alerts and waiting items') },
            h(
              'section.pt-osplit-box',
              { 'aria-labelledby': 'pt-osplit-low-title' },
              h(
                'div.pt-osplit-bhead',
                h('h2', { id: 'pt-osplit-low-title' }, both('منخفض المخزون', 'Low in stock')),
                h('span.pt-osplit-badge.pt-osplit-warn', both('7 منتجات', '7 items'))
              ),
              h(
                'ul.pt-osplit-low',
                LOW.map(function (l) {
                  return h(
                    'li',
                    h('div', h('b', l[0]), h('span', l[1])),
                    h('button.pt-osplit-order', { type: 'button' }, both('اطلب', 'Order'))
                  );
                })
              ),
              h('a.pt-osplit-all', { href: '#' }, both('كل المنتجات المنخفضة', 'All low items'))
            ),
            h(
              'section.pt-osplit-box',
              { 'aria-labelledby': 'pt-osplit-wait-title' },
              h('div.pt-osplit-bhead', h('h2', { id: 'pt-osplit-wait-title' }, both('بانتظارك', 'Waiting for you'))),
              h(
                'ul.pt-osplit-waits',
                WAITS.map(function (w) {
                  return h(
                    'li',
                    h(
                      'a',
                      { href: '#' },
                      h('span.pt-osplit-wname', w[0], w[2] ? h('small.pt-osplit-late', w[2]) : null),
                      h('span.pt-osplit-badge', w[1])
                    )
                  );
                })
              )
            )
          ),
          h(
            'section.pt-osplit-chart',
            { 'aria-labelledby': 'pt-osplit-chart-title' },
            h(
              'div.pt-osplit-chead',
              h('h2', { id: 'pt-osplit-chart-title' }, both('المبيعات بالساعة', 'Sales by hour')),
              h(
                'ul.pt-osplit-legend',
                h('li', h('span.pt-osplit-key'), both('اليوم', 'Today')),
                h('li', h('span.pt-osplit-key.pt-osplit-key-then'), both('الثلاثاء الماضي', 'Last Tuesday'))
              )
            ),
            h(
              'ol.pt-osplit-plot',
              { 'aria-hidden': 'true' },
              HOURS.map(function (x) {
                return h(
                  'li',
                  h(
                    'div.pt-osplit-slot',
                    x[1] !== null ? h('span.pt-osplit-bar.pt-osplit-h' + x[1]) : null,
                    h('span.pt-osplit-then.pt-osplit-at' + x[2])
                  ),
                  h('span.pt-osplit-hour', x[0] || '')
                );
              })
            ),
            h(
              'p.pt-osplit-summary',
              both(
                'حتى 4 م: 18,420 ر.س، أعلى بـ 6٪ من الثلاثاء الماضي في الوقت نفسه. ذروة الثلاثاء الماضي كانت بين 8 و9 م.',
                'Up to 4 PM: SAR 18,420, 6% above last Tuesday at the same time. Last Tuesday peaked between 8 and 9 PM.'
              )
            )
          ),
          h(
            'section.pt-osplit-shifts',
            { 'aria-labelledby': 'pt-osplit-shift-title' },
            h(
              'div.pt-osplit-chead',
              h('h2', { id: 'pt-osplit-shift-title' }, both('الورديات المفتوحة', 'Open shifts')),
              h('span.pt-osplit-count', both('3 صناديق', '3 tills'))
            ),
            h(
              'ul',
              SHIFTS.map(function (s) {
                return h(
                  'li',
                  h('span.pt-osplit-av' + (s[2] ? '.pt-osplit-tint-' + s[2] : ''), { 'aria-hidden': 'true' }, s[1]),
                  h('div', h('b', s[0]), h('span', s[3])),
                  h('span.pt-osplit-open', both('فُتحت ', 'Opened '), h('time', s[4]))
                );
              })
            )
          )
        ),
        css:
          '.pt-osplit' +
          BASE +
          srCss('pt-osplit') +
          '.pt-osplit-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-osplit-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-osplit-when { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-osplit-branch { display: grid; gap: 2px; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-osplit-branch select { min-block-size: 44px; min-inline-size: 180px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-base); font-weight: 400; }\n' +
          '.pt-osplit-today { min-inline-size: 0; }\n' +
          '.pt-osplit-tiles { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          cardCss('.pt-osplit-tile').replace('gap: var(--space-3)', 'gap: var(--space-1)') +
          '.pt-osplit-label { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-osplit-value { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-xl); font-weight: 700; line-height: 1.25; }\n' +
          '.pt-osplit-unit { margin-inline-start: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-osplit-change { margin: var(--space-1) 0 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          deltaCss('pt-osplit') +
          '.pt-osplit-side { display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; }\n' +
          cardCss('.pt-osplit-box') +
          '.pt-osplit-box { gap: var(--space-2); }\n' +
          '.pt-osplit-bhead, .pt-osplit-chead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); }\n' +
          '.pt-osplit h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-osplit-badge { flex: none; min-inline-size: 28px; padding: 2px var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; text-align: center; font-family: var(--font-numerals); }\n' +
          '.pt-osplit-warn { background: color-mix(in srgb, var(--color-warning) 16%, var(--color-surface)); }\n' +
          '.pt-osplit-low, .pt-osplit-waits, .pt-osplit-shifts ul { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-osplit-low li { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-2); }\n' +
          '.pt-osplit-low li + li, .pt-osplit-waits li + li, .pt-osplit-shifts li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-osplit-low div, .pt-osplit-shifts li div { flex: 1; display: grid; min-inline-size: 0; }\n' +
          '.pt-osplit-low b { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-osplit-low span, .pt-osplit-shifts li div span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-osplit-order { flex: none; min-block-size: 44px; min-inline-size: 64px; padding-inline: var(--space-3); border: 0; border-radius: var(--button-radius); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-osplit-all { justify-self: start; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-osplit-waits a { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 48px; color: inherit; text-decoration: none; }\n' +
          '.pt-osplit-wname { display: grid; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-osplit-late { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-danger); }\n' +
          '.pt-osplit-late::before { content: "! "; }\n' +
          cardCss('.pt-osplit-chart') +
          '.pt-osplit-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-osplit-legend li { display: inline-flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-osplit-key { inline-size: 12px; block-size: 12px; border-radius: var(--radius-sm); background: var(--color-primary); }\n' +
          '.pt-osplit-key-then { block-size: 3px; background: var(--color-on-surface); }\n' +
          '.pt-osplit-plot { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(14, minmax(0, 1fr)); }\n' +
          '.pt-osplit-plot li { display: grid; grid-template-rows: 150px auto; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-osplit-slot { position: relative; display: flex; align-items: flex-end; justify-content: center; border-block-end: 1px solid var(--color-control-border); background-image: linear-gradient(var(--color-border) 1px, transparent 1px); background-size: 100% 25%; }\n' +
          '.pt-osplit-bar { inline-size: 70%; max-inline-size: 26px; border-start-start-radius: var(--radius-sm); border-start-end-radius: var(--radius-sm); background: var(--color-primary); }\n' +
          '.pt-osplit-then { position: absolute; inset-inline: 8%; block-size: 3px; margin-block-end: -1px; border-radius: var(--radius-full); background: var(--color-on-surface); }\n' +
          sizeCss(
            'pt-osplit',
            'h',
            'block-size',
            HOURS.map(function (x) {
              return x[1];
            })
          ) +
          sizeCss(
            'pt-osplit',
            'at',
            'inset-block-end',
            HOURS.map(function (x) {
              return x[2];
            })
          ) +
          '.pt-osplit-hour { min-block-size: 1.2em; font-size: var(--font-size-sm); line-height: 1.2; color: var(--color-muted-text); text-align: center; white-space: nowrap; font-family: var(--font-numerals); }\n' +
          '.pt-osplit-summary { margin: 0; padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          cardCss('.pt-osplit-shifts') +
          '.pt-osplit-shifts { gap: var(--space-2); }\n' +
          '.pt-osplit-count { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-osplit-shifts li { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-2); }\n' +
          '.pt-osplit-shifts li div b { font-weight: 600; }\n' +
          avCss('pt-osplit', 36) +
          '.pt-osplit-open { font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-osplit-open time { font-family: var(--font-numerals); color: var(--color-on-surface); font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-osplit { grid-template-columns: minmax(0, 1fr) 320px; column-gap: var(--space-5); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-osplit-head { grid-column: 1 / -1; }\n  .pt-osplit-title { font-size: var(--font-size-2xl); }\n  .pt-osplit-today { grid-column: 1; grid-row: 2; }\n  .pt-osplit-chart { grid-column: 1; grid-row: 3; padding: var(--space-5); }\n  .pt-osplit-shifts { grid-column: 1; grid-row: 4; }\n  .pt-osplit-side { grid-column: 2; grid-row: 2 / span 3; align-self: start; position: sticky; inset-block-start: var(--space-4); }\n  .pt-osplit-tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  .pt-osplit-plot li { grid-template-rows: 200px auto; }\n}'
      },
      {
        id: 'queue',
        name: both('ما ينتظرك أولًا', 'What waits for you first'),
        fit: both(
          'لمن يبدأ يومه بالموافقات والردود: الموارد البشرية، إدارة متجر أو دورات أو فعالية، مركز البائع، لوحة المعلن العقاري',
          'For someone whose day starts with approvals and replies: HR, a store’s, a course platform’s or an event’s admin, a seller centre, a property advertiser'
        ),
        layout: both(
          [
            'في الأعلى سطر تحية باسم المستخدم («صباح الخير، نورة») وتحته التاريخ الميلادي والهجري بخط صغير، وفي النهاية حالة اليوم وزرها (مثل «حضرت 7:56 ص» وزر «تسجيل الانصراف»).',
            'أول كتلة «بانتظارك» بعدد ما فيها و«الأقدم أولًا»: مجموعات بحسب النوع (طلبات الإجازة، مطالبات المصروفات، طلبات الخطابات)، لكل مجموعة عنوان وعدد في شارة؛ في كل صف الحرف الأول، الاسم رابطًا يفتح الطلب، ما هو، وكم ينتظر، ومعه كلمة «متأخر» بلون الخطر إن طال، وزر إجراء رئيسي واحد في النهاية («اعتماد»، «إصدار»)؛ تحت المجموعة رابط «و2 طلبات أخرى».',
            'بعدها أرقام أصغر في بطاقة واحدة: الرقم بخط عريض واسمه تحته (الموظفون، انضموا، غادروا، تنتهي تجربتهم، وثائق قرب انتهائها)؛ ثم قوائم اليوم: من في إجازة اليوم وهذا الأسبوع بصفوف (الحرف الأول، الاسم، نوع الإجازة وحتى متى)، ثم رصيدي من الإجازة وزر «طلب إجازة».',
            'الإجراء قبل الأرقام دائمًا: على الجوال عمود واحد بهذا الترتيب، وكل زر وصف بارتفاع 44px على الأقل.',
            'من 768px: شبكة بعمودين، كتلة «بانتظارك» في العمود الأعرض (نحو ثلاثة أخماس) في البداية، والأرقام وقوائم اليوم في العمود الآخر؛ أقسام الشاشة الأخرى (قسيمة الراتب، الطلبات المفتوحة، تقويم المعاينات) بطاقات في العمود الآخر.'
          ],
          [
            'At the top a greeting line with the user’s name («Good morning, Noura») and under it the Gregorian and Hijri dates in small type, with the day’s state and its key at the end (e.g. «Checked in 7:56 AM» and a «Check out» key).',
            'The first block is «Waiting for you» with its count and «oldest first»: groups by kind (leave requests, expense claims, letter requests), each with a title and a count in a chip; each row has an initial, the name as a link that opens the request, what it is, how long it has waited, with the word «Late» in the danger colour when it is long, and one primary action key at the end («Approve», «Issue»); under the group an «And 2 more» link.',
            'After it smaller numbers in one card: the figure in bold with its name under it (headcount, joined, left, probation ending, documents near expiry); then today’s lists: who is off today and this week as rows (initial, name, the kind of leave and until when), then my leave balance and a «Request leave» key.',
            'Action always comes before numbers: on a phone one column in this order, every key and row at least 44px high.',
            'From 768px: a two-column grid, the «Waiting for you» block in the wider column (about three fifths) at the start, the numbers and today’s lists in the other; the screen’s other sections (the payslip, open requests, a viewings calendar) are cards in the other column.'
          ]
        ),
        tree: h(
          'main.pt-oqueue',
          h(
            'header.pt-oqueue-head',
            h(
              'div',
              h('h1.pt-oqueue-title', both('صباح الخير، نورة', 'Good morning, Noura')),
              h(
                'p.pt-oqueue-date',
                both(
                  'الثلاثاء 8 ديسمبر 2026 · 28 جمادى الآخرة 1448هـ',
                  'Tuesday 8 December 2026 · 28 Jumada II 1448 AH'
                )
              )
            ),
            h(
              'div.pt-oqueue-clock',
              h('span', both('حضرت ', 'Checked in '), h('time', both('7:56 ص', '7:56 AM'))),
              h('button.pt-oqueue-out', { type: 'button' }, both('تسجيل الانصراف', 'Check out'))
            )
          ),
          h(
            'section.pt-oqueue-wait',
            { 'aria-labelledby': 'pt-oqueue-wait-title' },
            h(
              'div.pt-oqueue-whead',
              h(
                'h2',
                { id: 'pt-oqueue-wait-title' },
                both('بانتظارك', 'Waiting for you'),
                h('span.pt-oqueue-total', both('9 طلبات', '9 requests'))
              ),
              h('span.pt-oqueue-order', both('الأقدم أولًا', 'Oldest first'))
            ),
            QUEUE.map(queueGroup)
          ),
          h(
            'section.pt-oqueue-nums',
            { 'aria-labelledby': 'pt-oqueue-nums-title' },
            h('h2', { id: 'pt-oqueue-nums-title' }, both('أرقام الموارد البشرية', 'HR numbers')),
            h(
              'ul',
              HR_NUMS.map(function (n) {
                return h(
                  n[2] ? 'li.pt-oqueue-flagged' : 'li',
                  h('b', n[1]),
                  h('span', n[0]),
                  n[2] ? h('a', { href: '#' }, n[2]) : null
                );
              })
            )
          ),
          h(
            'section.pt-oqueue-off',
            { 'aria-labelledby': 'pt-oqueue-off-title' },
            h(
              'div.pt-oqueue-shead',
              h('h2', { id: 'pt-oqueue-off-title' }, both('في إجازة من فريقي', 'Off in my team')),
              h('span', both('اليوم وهذا الأسبوع', 'Today and this week'))
            ),
            h(
              'ul',
              OFF.map(function (o) {
                return h(
                  'li',
                  h('span.pt-oqueue-av' + (o[2] ? '.pt-oqueue-tint-' + o[2] : ''), { 'aria-hidden': 'true' }, o[1]),
                  h('div', h('b', o[0]), h('span', o[3]))
                );
              })
            )
          ),
          h(
            'section.pt-oqueue-mine',
            { 'aria-labelledby': 'pt-oqueue-mine-title' },
            h('h2', { id: 'pt-oqueue-mine-title' }, both('رصيد إجازاتي', 'My leave balance')),
            h(
              'dl',
              h('div', h('dt', both('سنوية', 'Annual')), h('dd', both('21 يومًا', '21 days'))),
              h('div', h('dt', both('مرضية', 'Sick')), h('dd', both('27 يومًا', '27 days')))
            ),
            h('button.pt-oqueue-ask', { type: 'button' }, both('طلب إجازة', 'Request leave'))
          )
        ),
        css:
          '.pt-oqueue' +
          BASE +
          '.pt-oqueue-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-oqueue-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-oqueue-date { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-clock { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-clock time { font-family: var(--font-numerals); font-weight: 700; color: var(--color-on-surface); }\n' +
          '.pt-oqueue-out { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          cardCss('.pt-oqueue-wait') +
          '.pt-oqueue-wait { gap: var(--space-4); border-color: color-mix(in srgb, var(--color-primary) 35%, var(--color-border)); box-shadow: var(--shadow-sm); }\n' +
          '.pt-oqueue-whead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-oqueue h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-oqueue-wait h2 { display: flex; align-items: baseline; gap: var(--space-2); font-size: var(--font-size-lg); }\n' +
          '.pt-oqueue-total { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-oqueue-order { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-group { display: grid; gap: var(--space-1); }\n' +
          '.pt-oqueue-group + .pt-oqueue-group { padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-oqueue-group h3 { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-muted-text); }\n' +
          '.pt-oqueue-badge { min-inline-size: 24px; padding: 0 var(--space-2); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); text-align: center; font-family: var(--font-numerals); }\n' +
          '.pt-oqueue-group ul, .pt-oqueue-nums ul, .pt-oqueue-off ul { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-oqueue-row { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); padding-block: var(--space-2); }\n' +
          avCss('pt-oqueue', 40) +
          '.pt-oqueue-what { display: grid; min-inline-size: 0; }\n' +
          '.pt-oqueue-what a { color: inherit; font-weight: 700; text-decoration: none; }\n' +
          '.pt-oqueue-what > span { font-size: var(--font-size-sm); }\n' +
          '.pt-oqueue-age { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-late { padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-danger) 14%, var(--color-surface)); color: var(--color-danger); font-weight: 700; }\n' +
          '.pt-oqueue-go { min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; white-space: nowrap; }\n' +
          '.pt-oqueue-rest { justify-self: start; display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          cardCss('.pt-oqueue-nums') +
          '.pt-oqueue-nums ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-oqueue-nums li { display: grid; align-content: start; gap: 2px; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-background); }\n' +
          '.pt-oqueue-nums b { font-family: var(--font-numerals); font-size: var(--font-size-xl); line-height: 1.2; }\n' +
          '.pt-oqueue-nums span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-flagged { grid-column: 1 / -1; border-inline-start: 3px solid var(--color-warning); }\n' +
          '.pt-oqueue-flagged a { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          cardCss('.pt-oqueue-off') +
          '.pt-oqueue-off { gap: var(--space-2); }\n' +
          '.pt-oqueue-shead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-oqueue-shead span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-off li { display: flex; align-items: center; gap: var(--space-3); min-block-size: 48px; padding-block: var(--space-2); }\n' +
          '.pt-oqueue-off li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-oqueue-off li div { display: grid; min-inline-size: 0; }\n' +
          '.pt-oqueue-off li b { font-weight: 600; }\n' +
          '.pt-oqueue-off li span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          cardCss('.pt-oqueue-mine') +
          '.pt-oqueue-mine dl { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-oqueue-mine dl div { display: grid; }\n' +
          '.pt-oqueue-mine dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-oqueue-mine dd { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-oqueue-ask { min-block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-background); color: inherit; font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-oqueue { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); grid-template-rows: auto auto auto auto 1fr; column-gap: var(--space-5); row-gap: var(--space-4); padding: var(--space-6); }\n  .pt-oqueue-head { grid-column: 1 / -1; }\n  .pt-oqueue-title { font-size: var(--font-size-2xl); }\n  .pt-oqueue-wait { grid-column: 1; grid-row: 2 / -1; align-self: start; padding: var(--space-5); }\n  .pt-oqueue-nums, .pt-oqueue-off, .pt-oqueue-mine { grid-column: 2; }\n  .pt-oqueue-nums ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}'
      }
    ]
  };
});
