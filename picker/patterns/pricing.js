/*
 * Pattern «Pricing and plans» (catalog plan, phase 3, batch 2, 2026-12-08): where a visitor sees what each choice
 * costs and what it gives before paying: a SaaS's plans, a club's memberships, an event's ticket tiers. Three forms:
 * plan cards, a comparison table, tiers to pick quantities from. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
 * screens first; the second layout starts at 768px.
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
  var TITLE = both('اختر باقتك', 'Choose your plan');
  var VAT = both(
    'الأسعار لا تشمل ضريبة القيمة المضافة 15% · ألغِ متى شئت دون رسوم',
    'Prices exclude 15% VAT · Cancel anytime, no fees'
  );
  // The three plans every form but the tiers shares: name, price a month, who it is for, its key.
  var PLANS = [
    {
      name: both('الأساسية', 'Basic'),
      price: '49',
      who: both('لفريق صغير يبدأ', 'For a small team getting started'),
      key: both('ابدأ مجانًا', 'Start free')
    },
    {
      name: both('الأعمال', 'Business'),
      price: '99',
      who: both('لشركة تنمو وتحتاج التقارير', 'For a growing company that needs reports'),
      key: both('ابدأ تجربة 14 يومًا', 'Start a 14-day trial'),
      pick: true
    },
    {
      name: both('المؤسسات', 'Enterprise'),
      price: '199',
      who: both('لجهة كبيرة بمتطلبات أمان', 'For a large organisation with security needs'),
      key: both('تحدّث مع المبيعات', 'Talk to sales')
    }
  ];
  var POPULAR = both('الأكثر طلبًا', 'Most popular');
  function num(p) {
    return both(p, 'SAR ' + p);
  }
  var PER = both('ر.س للمستخدم شهريًا', 'per user / month');
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function headCss(c) {
    return (
      '.' +
      c +
      '-head { display: grid; gap: var(--space-1); text-align: center; }\n' +
      '.' +
      c +
      '-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
      '.' +
      c +
      '-lead { margin: 0; color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-note { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }
  // A segmented switch: a row of keys inside one rounded frame, the pressed one in the primary colour.
  function segCss(c, sel, on) {
    return (
      '.' +
      c +
      '-switch { display: flex; gap: var(--space-1); padding: var(--space-1); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-switch ' +
      sel +
      ' { flex: 1; display: inline-flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: var(--space-1) var(--space-2); min-block-size: 44px; padding: var(--space-1) var(--space-4); border: 0; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; }\n' +
      '.' +
      c +
      '-switch ' +
      sel +
      on +
      ' { background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n'
    );
  }
  function keyCss(c) {
    return (
      '.' +
      c +
      '-go, .' +
      c +
      '-alt { min-block-size: 48px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
      '.' +
      c +
      '-go { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
      '.' +
      c +
      '-alt { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n'
    );
  }

  var FEATURES = [
    [
      both('حتى 5 مستخدمين', 'Up to 5 users'),
      both('10 جيجابايت تخزين', '10 GB storage'),
      both('دعم بالبريد', 'Email support')
    ],
    [
      both('حتى 50 مستخدمًا', 'Up to 50 users'),
      both('100 جيجابايت تخزين', '100 GB storage'),
      both('تقارير وصلاحيات متقدمة', 'Advanced reports and roles'),
      both('دعم بالمحادثة', 'Chat support')
    ],
    [
      both('مستخدمون بلا حد', 'Unlimited users'),
      both('تخزين بلا حد', 'Unlimited storage'),
      both('دخول موحّد SSO', 'Single sign-on (SSO)'),
      both('مدير حساب مخصص', 'A dedicated account manager')
    ]
  ];

  // The comparison: groups of rows, each row a feature and its value in the three plans (true ✓, false —, or text).
  var GROUPS = [
    [
      both('الاستخدام', 'Usage'),
      [
        [both('المستخدمون', 'Users'), '5', '50', both('بلا حد', 'Unlimited')],
        [
          both('التخزين', 'Storage'),
          both('10 جيجابايت', '10 GB'),
          both('100 جيجابايت', '100 GB'),
          both('بلا حد', 'Unlimited')
        ]
      ]
    ],
    [
      both('العمل معًا', 'Working together'),
      [
        [both('مشاركة الملفات', 'File sharing'), true, true, true],
        [both('الصلاحيات المتقدمة', 'Advanced roles'), false, true, true],
        [both('التقارير', 'Reports'), false, true, true]
      ]
    ],
    [
      both('الأمان والدعم', 'Security and support'),
      [
        [both('الدخول الموحّد SSO', 'Single sign-on (SSO)'), false, false, true],
        [
          both('الدعم', 'Support'),
          both('البريد', 'Email'),
          both('المحادثة', 'Chat'),
          both('مدير حساب', 'Account manager')
        ]
      ]
    ]
  ];
  function cell(v, pick) {
    var sel = 'td' + (pick ? '.pt-compare-pick' : '');
    if (v === true)
      return h(
        sel,
        h('span.pt-compare-yes', { 'aria-hidden': 'true' }, '✓'),
        h('span.pt-compare-sr', both('متاح', 'Included'))
      );
    if (v === false)
      return h(
        sel,
        h('span.pt-compare-no', { 'aria-hidden': 'true' }, '—'),
        h('span.pt-compare-sr', both('غير متاح', 'Not included'))
      );
    return h(sel, v);
  }

  // The event's tiers: name, what it includes, price, seats left (low when 20 or fewer), how many picked.
  var TIERS = [
    {
      name: both('الطلاب', 'Students'),
      what: both('دخول يومي الملتقى بالبطاقة الجامعية', 'Both days, with a university card'),
      price: '99',
      n: 0
    },
    {
      name: both('العامة', 'General'),
      what: both('دخول يومين، كل الجلسات والمعرض', 'Two days, all talks and the expo'),
      price: '199',
      n: 2
    },
    {
      name: both('كبار الزوار', 'VIP'),
      what: both('مقاعد أمامية، صالة خاصة، غداء الملتقى', 'Front seats, a private lounge and lunch'),
      price: '599',
      left: both('باقي 12', '12 left'),
      n: 0
    }
  ];

  return {
    id: 'pricing',
    forms: [
      {
        id: 'cards',
        name: both('بطاقات الباقات', 'Plan cards'),
        fit: both('لثلاث باقات أو أقل يُختار منها بسرعة', 'For three plans or fewer, picked at a glance'),
        layout: both(
          [
            'في الأعلى في الوسط: العنوان وسطر تحته، ثم مفتاح مقسّم «شهري / سنوي» ومع «سنوي» شارة صغيرة «وفّر شهرين».',
            'ثم ثلاث بطاقات باقات، كل بطاقة: الاسم، ثم السعر الشهري كبيرًا بخط الأرقام ووحدته صغيرة بجانبه، ثم سطر لمن تناسب، ثم زرها، ثم قائمة المزايا بعلامة ✓ قبل كل منها تحت خط.',
            'الباقة الموصى بها إطارها بلون الأساسي وظل أوضح، وشارة «الأكثر طلبًا» تجلس على حافتها العليا، وزرها أساسي؛ أزرار الباقتين الأخريين ثانوية.',
            'تحت البطاقات سطر صغير في الوسط: الأسعار لا تشمل ضريبة القيمة المضافة 15%، وألغِ متى شئت.',
            'على الجوال البطاقات فوق بعضها بالترتيب نفسه؛ من 768px ثلاثة أعمدة متساوية الارتفاع جنبًا إلى جنب بعرض أقصاه نحو 1040px في الوسط.'
          ],
          [
            'At the top, centered: the title with a line under it, then a «Monthly / Yearly» segmented switch, with a small «Save 2 months» badge on «Yearly».',
            'Then three plan cards, each: the name, then the monthly price large in the numerals font with its unit small beside it, then a line on who it suits, then its key, then the feature list with a ✓ before each, under a line.',
            'The recommended plan has a primary-colored border and a stronger shadow, a «Most popular» badge sitting on its top edge, and a primary key; the other two have secondary keys.',
            'Under the cards a small centered line: prices exclude 15% VAT, and cancel anytime.',
            'On a phone the cards stack in the same order; from 768px three equal-height columns side by side, at most about 1040px wide, centered.'
          ]
        ),
        tree: h(
          'main.pt-plans',
          h(
            'header.pt-plans-head',
            h('h1.pt-plans-title', TITLE),
            h('p.pt-plans-lead', both('جرّب أي باقة 14 يومًا دون بطاقة', 'Try any plan for 14 days, no card needed'))
          ),
          h(
            'div.pt-plans-switch',
            { role: 'group', 'aria-label': both('مدة الفوترة', 'Billing period') },
            h('button', { type: 'button', 'aria-pressed': 'true' }, both('شهري', 'Monthly')),
            h(
              'button',
              { type: 'button', 'aria-pressed': 'false' },
              both('سنوي', 'Yearly'),
              h('span.pt-plans-save', both('وفّر شهرين', 'Save 2 months'))
            )
          ),
          h(
            'ul.pt-plans-list',
            PLANS.map(function (p, i) {
              return h(
                'li.pt-plans-card' + (p.pick ? '.pt-plans-pick' : ''),
                p.pick ? h('p.pt-plans-badge', POPULAR) : null,
                h('h2.pt-plans-name', p.name),
                h('p.pt-plans-price', h('span.pt-plans-num', num(p.price)), h('span.pt-plans-per', PER)),
                h('p.pt-plans-for', p.who),
                h('button.pt-plans-' + (p.pick ? 'go' : 'alt'), { type: 'button' }, p.key),
                h(
                  'ul.pt-plans-features',
                  FEATURES[i].map(function (f) {
                    return h('li', f);
                  })
                )
              );
            })
          ),
          h('p.pt-plans-note', VAT)
        ),
        css:
          '.pt-plans' +
          BASE +
          headCss('pt-plans') +
          segCss('pt-plans', 'button', '[aria-pressed="true"]') +
          '.pt-plans-switch { justify-self: center; inline-size: min(100%, 360px); box-sizing: border-box; }\n' +
          '.pt-plans-save { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 18%, var(--color-surface)); color: var(--color-on-surface); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-plans-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-6); }\n' +
          '.pt-plans-card { position: relative; display: grid; grid-template-rows: auto auto auto auto 1fr; gap: var(--space-3); padding: var(--space-6) var(--space-5) var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-plans-pick { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); }\n' +
          '.pt-plans-badge { position: absolute; inset-block-start: 0; inset-inline-start: var(--space-5); margin: 0; padding: var(--space-1) var(--space-3); transform: translateY(-50%); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-plans-name { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-plans-price { margin: 0; display: grid; }\n' +
          '.pt-plans-num { font-family: var(--font-numerals); font-size: var(--font-size-3xl); font-weight: 700; line-height: 1.1; }\n' +
          '.pt-plans-per { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-plans-for { margin: 0; color: var(--color-muted-text); }\n' +
          keyCss('pt-plans') +
          '.pt-plans-features { list-style: none; margin: 0; padding: var(--space-4) 0 0; display: grid; align-content: start; gap: var(--space-2); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-plans-features li { display: flex; gap: var(--space-2); }\n' +
          '.pt-plans-features li::before { content: "✓"; flex: none; color: var(--color-success); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-plans { padding: var(--space-8) var(--space-6); gap: var(--space-6); }\n  .pt-plans-list { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); align-items: stretch; inline-size: 100%; max-inline-size: 1040px; margin-inline: auto; padding-block-start: var(--space-3); }\n  .pt-plans-card { grid-row: span 5; grid-template-rows: subgrid; }\n}'
      },
      {
        id: 'compare',
        name: both('جدول مقارنة', 'Comparison table'),
        fit: both('حين تختلف الباقات في مزايا كثيرة', 'When plans differ in many features'),
        layout: both(
          [
            'في الأعلى في الوسط: العنوان وسطر تحته.',
            'جدول حقيقي: العمود الأول أسماء المزايا، وعمود لكل باقة؛ صف الرأس فيه اسم الباقة وسعرها الشهري بخط الأرقام وزرها، وهو ثابت في أعلى الشاشة عند التمرير.',
            'المزايا صفوف تحت عناوين مجموعات صغيرة بخط عريض («الاستخدام»، «العمل معًا»، «الأمان والدعم»)؛ في الخلايا ✓ بلون النجاح أو — باهتة أو قيمة، ولكلٍّ كلمة يقرؤها قارئ الشاشة؛ عمود الباقة الموصى بها بخلفية خفيفة بلون الأساسي وشارة «الأكثر طلبًا».',
            'على الجوال باقة واحدة في كل مرة: فوق الجدول مفتاح مقسّم بأسماء الباقات الثلاث، والجدول يعرض عمود المزايا وعمود الباقة المختارة فقط، فلا تمرير جانبي.',
            'من 768px: يختفي المفتاح وتظهر الأعمدة كلها، عمود المزايا نحو الثلث، والجدول في الوسط بعرض أقصاه 960px، وتحته سطر الضريبة.'
          ],
          [
            'At the top, centered: the title with a line under it.',
            "A real table: the first column the feature names, then a column per plan; the head row holds each plan's name, its monthly price in the numerals font and its key, and stays fixed at the top of the screen while scrolling.",
            "The features are rows under small bold group headings («Usage», «Working together», «Security and support»); cells hold a ✓ in the success color, a faint —, or a value, each with a word for screen readers; the recommended plan's column has a light primary tint and a «Most popular» badge.",
            "On a phone one plan at a time: above the table a segmented switch with the three plan names, and the table shows only the feature column and the chosen plan's column, so nothing scrolls sideways.",
            'From 768px: the switch goes and every column shows, the feature column about a third, the table centered at most 960px wide, with the VAT line under it.'
          ]
        ),
        tree: h(
          'main.pt-compare',
          h(
            'header.pt-compare-head',
            h('h1.pt-compare-title', both('قارن الباقات', 'Compare plans')),
            h('p.pt-compare-lead', both('كل ما تحصل عليه في كل باقة', 'Everything you get in each plan'))
          ),
          h(
            'div.pt-compare-switch',
            { role: 'group', 'aria-label': both('الباقة المعروضة', 'Plan shown') },
            PLANS.map(function (p) {
              return h('button', { type: 'button', 'aria-pressed': p.pick ? 'true' : 'false' }, p.name);
            })
          ),
          h(
            'table.pt-compare-table',
            h(
              'thead',
              h(
                'tr',
                h('th', { scope: 'col' }, h('span.pt-compare-sr', both('الميزة', 'Feature'))),
                PLANS.map(function (p) {
                  return h(
                    'th' + (p.pick ? '.pt-compare-pick' : ''),
                    { scope: 'col' },
                    p.pick ? h('span.pt-compare-badge', POPULAR) : null,
                    h('span.pt-compare-name', p.name),
                    h('span.pt-compare-price', both(p.price + ' ر.س / شهريًا', 'SAR ' + p.price + ' / mo')),
                    h('button.pt-compare-' + (p.pick ? 'go' : 'alt'), { type: 'button' }, both('اختر', 'Choose'))
                  );
                })
              )
            ),
            GROUPS.map(function (g) {
              return h(
                'tbody',
                h('tr.pt-compare-group', h('th', { scope: 'colgroup', colspan: '4' }, g[0])),
                g[1].map(function (r) {
                  return h('tr', h('th', { scope: 'row' }, r[0]), cell(r[1]), cell(r[2], true), cell(r[3]));
                })
              );
            })
          ),
          h('p.pt-compare-note', VAT)
        ),
        css:
          '.pt-compare' +
          BASE +
          headCss('pt-compare') +
          segCss('pt-compare', 'button', '[aria-pressed="true"]') +
          '.pt-compare-switch button { padding-inline: var(--space-2); }\n' +
          '.pt-compare-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n' +
          '.pt-compare-table { inline-size: 100%; border-collapse: separate; border-spacing: 0; }\n' +
          '.pt-compare-table thead th:first-child { inline-size: 50%; }\n' +
          '.pt-compare-table th, .pt-compare-table td { padding: var(--space-3) var(--space-2); border-block-end: 1px solid var(--color-border); vertical-align: middle; overflow-wrap: anywhere; }\n' +
          '.pt-compare-table thead th { position: sticky; inset-block-start: 0; z-index: 1; vertical-align: bottom; background: var(--color-background); border-block-end: 1px solid var(--color-control-border); }\n' +
          '.pt-compare-table thead th[scope="col"] + th { text-align: center; }\n' +
          '.pt-compare-table thead th.pt-compare-pick { background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); border-start-start-radius: var(--radius-md); border-start-end-radius: var(--radius-md); }\n' +
          '.pt-compare-table thead th > span { display: block; }\n' +
          '.pt-compare-badge { justify-self: center; margin-block-end: var(--space-2); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-compare-name { font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-compare-price { margin-block: var(--space-1) var(--space-2); font-family: var(--font-numerals); font-weight: 400; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          keyCss('pt-compare') +
          '.pt-compare-go, .pt-compare-alt { inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-2); }\n' +
          '.pt-compare-group th { padding-block: var(--space-5) var(--space-2); text-align: start; font-size: var(--font-size-sm); color: var(--color-muted-text); border-block-end-color: var(--color-control-border); }\n' +
          '.pt-compare-table tbody th[scope="row"] { text-align: start; font-weight: 400; }\n' +
          '.pt-compare-table td { text-align: center; font-family: var(--font-numerals); }\n' +
          '.pt-compare-table td.pt-compare-pick { background: color-mix(in srgb, var(--color-primary) 6%, transparent); font-weight: 600; }\n' +
          '.pt-compare-yes { color: var(--color-success); font-weight: 700; font-size: var(--font-size-lg); }\n' +
          '.pt-compare-no { color: var(--color-muted-text); }\n' +
          '.pt-compare-table tr > :nth-child(2), .pt-compare-table tr > :nth-child(4) { display: none; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-compare { grid-template-columns: minmax(0, 960px); justify-content: center; padding: var(--space-8) var(--space-6); }\n' +
          '  .pt-compare-switch { display: none; }\n' +
          '  .pt-compare-table tr > :nth-child(2), .pt-compare-table tr > :nth-child(4) { display: table-cell; }\n' +
          '  .pt-compare-table { table-layout: fixed; }\n' +
          '  .pt-compare-table thead th:first-child { inline-size: 31%; }\n' +
          '  .pt-compare-table th, .pt-compare-table td { padding-inline: var(--space-3); }\n' +
          '  .pt-compare-go, .pt-compare-alt { padding-inline: var(--space-4); }\n' +
          '}'
      },
      {
        id: 'tiers',
        name: both('فئات بالعدد', 'Tiers to count'),
        fit: both('لتذاكر أو مقاعد يُشترى منها أكثر من واحد', 'For tickets or seats bought more than one at a time'),
        layout: both(
          [
            'في الأعلى: العنوان، وتحته سطر الفعالية (الاسم، التاريخ، المكان) وأن الأسعار شاملة الضريبة.',
            'ثم الفئات صفوفًا في بطاقات: في البداية الاسم، ثم سطر بما تشمله، ثم السعر بخط الأرقام ومعه عند القلة شارة «باقي 12» بنقطة بلون التنبيه؛ وفي النهاية عدّاد «− العدد +» بأزرار 44px وأسماء لقارئ الشاشة.',
            'الفئة التي اختير منها شيء إطارها بلون الأساسي؛ الفئة النافدة باهتة بخلفية الصفحة، سعرها مشطوب، وبدل العدّاد شارة «نفدت» وتحت وصفها رابط «انضم لقائمة الانتظار».',
            'شريط ثابت أسفل الشاشة بعرضها: في البداية عدد التذاكر المختارة وتحته الإجمالي كبيرًا بخط الأرقام، وفي النهاية الزر الأساسي «متابعة».',
            'من 768px: كل شيء في عمود في وسط الشاشة بعرض أقصاه 720px، والشريط في أسفل هذا العمود بزوايا علوية مستديرة.'
          ],
          [
            "At the top: the title, with the event's line under it (name, date, place) and that prices include VAT.",
            'Then the tiers as rows in cards: at the start the name, a line on what it includes, then the price in the numerals font with, when few are left, a «12 left» badge with a warning-colored dot; at the end a «− count +» stepper with 44px keys and names for screen readers.',
            'A tier with tickets picked has a primary-colored border; a sold-out tier is faded on the page background, its price struck through, a «Sold out» badge in place of the stepper and a «Join the waiting list» link under its description.',
            'A bar fixed at the bottom of the screen, full width: at the start the number of tickets picked with the total large under it in the numerals font, and at the end the primary «Continue» key.',
            'From 768px: everything in a column in the middle of the screen at most 720px wide, the bar at the foot of that column with rounded top corners.'
          ]
        ),
        tree: h(
          'main.pt-tiers',
          h(
            'header.pt-tiers-head',
            h('h1.pt-tiers-title', both('التذاكر', 'Tickets')),
            h(
              'p.pt-tiers-event',
              both(
                'ملتقى الرياض للتقنية · 14–15 يناير 2027 · واجهة الرياض',
                'Riyadh Tech Forum · 14–15 Jan 2027 · Riyadh Front'
              )
            ),
            h('p.pt-tiers-vat', both('الأسعار شاملة ضريبة القيمة المضافة', 'Prices include VAT'))
          ),
          h(
            'ul.pt-tiers-list',
            TIERS.map(function (t) {
              return h(
                'li.pt-tiers-row' + (t.n ? '.pt-tiers-on' : ''),
                h(
                  'div.pt-tiers-info',
                  h('h2.pt-tiers-name', t.name),
                  h('p.pt-tiers-what', t.what),
                  h(
                    'p.pt-tiers-meta',
                    h('span.pt-tiers-price', both(t.price + ' ر.س', 'SAR ' + t.price)),
                    t.left ? h('span.pt-tiers-few', h('span.pt-tiers-dot', { 'aria-hidden': 'true' }), t.left) : null
                  )
                ),
                h(
                  'div.pt-tiers-step',
                  { role: 'group', 'aria-label': both('عدد تذاكر ' + t.name.ar, t.name.en + ' tickets') },
                  h(
                    'button',
                    t.n
                      ? { type: 'button', 'aria-label': both('أنقص واحدة', 'One fewer') }
                      : { type: 'button', 'aria-label': both('أنقص واحدة', 'One fewer'), disabled: '' },
                    '−'
                  ),
                  h('output', { 'aria-live': 'polite' }, String(t.n)),
                  h('button', { type: 'button', 'aria-label': both('أضف واحدة', 'One more') }, '+')
                )
              );
            }),
            h(
              'li.pt-tiers-row.pt-tiers-out',
              h(
                'div.pt-tiers-info',
                h('h2.pt-tiers-name', both('الحجز المبكر', 'Early bird')),
                h('p.pt-tiers-what', both('مثل العامة بسعر أقل', 'Same as General, for less')),
                h('p.pt-tiers-meta', h('s.pt-tiers-price', both('149 ر.س', 'SAR 149'))),
                h('a.pt-tiers-wait', { href: '#' }, both('انضم لقائمة الانتظار', 'Join the waiting list'))
              ),
              h('span.pt-tiers-gone', both('نفدت', 'Sold out'))
            )
          ),
          h(
            'div.pt-tiers-bar',
            h(
              'p.pt-tiers-sum',
              h('span.pt-tiers-count', both('تذكرتان', '2 tickets')),
              h('span.pt-tiers-total', both('398 ر.س', 'SAR 398'))
            ),
            h('button.pt-tiers-go', { type: 'button' }, both('متابعة', 'Continue'))
          )
        ),
        css:
          '.pt-tiers' +
          BASE +
          '.pt-tiers { grid-template-rows: auto auto minmax(0, 1fr); gap: var(--space-4); padding-block-end: 0; }\n' +
          '.pt-tiers-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-tiers-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-tiers-event { margin: 0; font-weight: 600; }\n' +
          '.pt-tiers-vat { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tiers-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-tiers-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tiers-on { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }\n' +
          '.pt-tiers-info { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-tiers-name { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-tiers-what { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tiers-meta { margin: var(--space-1) 0 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-tiers-price { font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-tiers-few { display: inline-flex; align-items: center; gap: var(--space-1); padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tiers-dot { inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-warning); }\n' +
          '.pt-tiers-step { display: flex; align-items: center; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); }\n' +
          '.pt-tiers-step button { inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-tiers-step button:disabled { color: var(--color-muted-text); opacity: 0.5; }\n' +
          '.pt-tiers-step output { min-inline-size: 2ch; text-align: center; font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-tiers-out { background: var(--color-background); border-style: dashed; color: var(--color-muted-text); }\n' +
          '.pt-tiers-out .pt-tiers-price { font-weight: 400; }\n' +
          '.pt-tiers-wait { justify-self: start; display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tiers-gone { padding: var(--space-1) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tiers-bar { position: sticky; inset-block-end: 0; align-self: end; display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); margin-inline: calc(-1 * var(--space-4)); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); box-shadow: var(--shadow-md); }\n' +
          '.pt-tiers-sum { margin: 0; display: grid; }\n' +
          '.pt-tiers-count { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tiers-total { font-family: var(--font-numerals); font-size: var(--font-size-xl); font-weight: 700; line-height: 1.2; }\n' +
          '.pt-tiers-go { flex: none; min-inline-size: 140px; min-block-size: 48px; padding-inline: var(--space-6); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tiers { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-8) var(--space-6) 0; }\n' +
          '  .pt-tiers-row { padding: var(--space-4) var(--space-5); }\n' +
          '  .pt-tiers-bar { margin-inline: 0; padding: var(--space-4) var(--space-5); border: 1px solid var(--color-border); border-block-end: 0; border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); }\n' +
          '}'
      }
    ]
  };
});
