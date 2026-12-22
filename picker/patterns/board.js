/*
 * Pattern «Board with columns» (catalog plan, phase 3, batch 4, 2026-12-08): work laid out in columns by its stage: a
 * project's tasks by status, a CRM's deals by pipeline stage, a restaurant branch's orders from new to ready. Three
 * forms: status columns, the stages' totals first, big action tickets. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small screens
 * first; the second layout starts at 768px.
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
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // A count in words: one, two, then a number (Arabic has a dual).
  function many(n, one, two, few, en) {
    var ar = n === 1 ? one : n === 2 ? two : n + ' ' + few;
    return both(ar, n + ' ' + en + (n === 1 ? '' : 's'));
  }
  // The people: a face is their first letter on a tint, with the name for a screen reader.
  var P = {
    reem: [both('ريم الشهري', 'Reem Alshehri'), both('ر', 'R'), 'primary'],
    fahad: [both('فهد العتيبي', 'Fahad Alotaibi'), both('ف', 'F'), 'secondary'],
    sara: [both('سارة الغامدي', 'Sara Alghamdi'), both('س', 'S'), 'neutral'],
    majed: [both('ماجد الزهراني', 'Majed Alzahrani'), both('م', 'M'), 'secondary'],
    noura: [both('نورة القحطاني', 'Noura Alqahtani'), both('ن', 'N'), 'primary'],
    abdullah: [both('عبدالله المطيري', 'Abdullah Almutairi'), both('ع', 'A'), 'neutral']
  };
  function face(c, who) {
    var p = P[who];
    return h('span.' + c + '-face.' + c + '-tint-' + p[2], { role: 'img', 'aria-label': p[0] }, p[1]);
  }
  function faceCss(c, size) {
    return (
      '.' +
      c +
      '-face { flex: none; display: inline-grid; place-items: center; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; border-radius: var(--radius-full); border: 2px solid var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; line-height: 1; }\n' +
      '.' +
      c +
      '-tint-primary { background: var(--color-primary-100); color: var(--color-primary-900); }\n' +
      '.' +
      c +
      '-tint-secondary { background: var(--color-secondary-100); color: var(--color-secondary-900); }\n' +
      '.' +
      c +
      '-tint-neutral { background: var(--color-neutral-200); color: var(--color-neutral-900); }\n' +
      '.' +
      c +
      '-faces { display: inline-flex; align-items: center; }\n' +
      '.' +
      c +
      '-faces > * + * { margin-inline-start: calc(var(--space-2) * -1); }\n'
    );
  }

  /* ---------- status columns: a project's tasks ---------- */
  var LABEL = {
    design: [both('تصميم', 'Design'), 'primary'],
    dev: [both('تطوير', 'Build'), 'secondary'],
    copy: [both('محتوى', 'Copy'), 'neutral'],
    qa: [both('اختبار', 'Testing'), 'info']
  };
  var COLS = [
    {
      id: 'todo',
      name: both('للعمل', 'To do'),
      n: 5,
      cards: [
        {
          label: 'design',
          title: both('شاشة استبدال النقاط', 'Points redemption screen'),
          check: [0, 4],
          due: both('15 ديسمبر', '15 Dec'),
          com: 2,
          who: ['reem']
        },
        {
          label: 'copy',
          title: both('نصوص رسائل الترحيب', 'Welcome message copy'),
          check: [1, 3],
          due: both('18 ديسمبر', '18 Dec'),
          com: 0,
          who: ['sara']
        }
      ]
    },
    {
      id: 'doing',
      name: both('قيد التنفيذ', 'In progress'),
      n: 3,
      on: true,
      cards: [
        {
          label: 'dev',
          title: both('ربط رصيد النقاط بنقاط البيع', 'Link the points balance to the tills'),
          check: [3, 5],
          due: both('7 ديسمبر', '7 Dec'),
          late: true,
          com: 4,
          who: ['fahad', 'majed']
        },
        {
          label: 'design',
          title: both('أيقونات المستويات الثلاثة', 'Icons for the three tiers'),
          check: [4, 6],
          due: both('12 ديسمبر', '12 Dec'),
          com: 1,
          who: ['reem']
        },
        {
          label: 'dev',
          title: both('الدفع بمدى وApple Pay', 'Paying with mada and Apple Pay'),
          check: [1, 4],
          due: both('20 ديسمبر', '20 Dec'),
          com: 6,
          who: ['majed']
        }
      ]
    },
    {
      id: 'review',
      name: both('للمراجعة', 'In review'),
      n: 2,
      cards: [
        {
          label: 'qa',
          title: both('اختبار التسجيل برقم الجوال', 'Test sign-up by mobile number'),
          check: [6, 6],
          due: both('10 ديسمبر', '10 Dec'),
          com: 3,
          who: ['noura', 'fahad']
        }
      ]
    },
    {
      id: 'done',
      name: both('تمّت', 'Done'),
      n: 8,
      quiet: true,
      cards: [
        {
          label: 'copy',
          title: both('سياسة الخصوصية والشروط', 'Privacy policy and terms'),
          check: [5, 5],
          due: both('3 ديسمبر', '3 Dec'),
          com: 2,
          who: ['sara']
        }
      ]
    }
  ];
  function bdcolCard(t) {
    var l = LABEL[t.label];
    var full = t.check[0] === t.check[1];
    return h(
      'li.pt-bdcol-card',
      h(
        'div.pt-bdcol-cardtop',
        h('span.pt-bdcol-label.pt-bdcol-label-' + l[1], l[0]),
        h(
          'button.pt-bdcol-move',
          {
            type: 'button',
            'aria-haspopup': 'menu',
            'aria-label': both('نقل إلى عمود آخر أو حذف', 'Move to another column or delete')
          },
          both('نقل إلى', 'Move to')
        )
      ),
      h('h3.pt-bdcol-name', h('a', { href: '#' }, t.title)),
      h(
        'div.pt-bdcol-meta',
        h(
          full ? 'span.pt-bdcol-check.pt-bdcol-full' : 'span.pt-bdcol-check',
          h('span.pt-bdcol-sr', both('قائمة التحقق: ', 'Checklist: ')),
          h('span', { dir: 'ltr' }, t.check[0] + '/' + t.check[1])
        ),
        t.late
          ? h('span.pt-bdcol-due.pt-bdcol-late', both('متأخرة · ', 'Overdue · '), t.due)
          : h('span.pt-bdcol-due', t.due),
        t.com ? h('span.pt-bdcol-com', h('span.pt-bdcol-sr', both('التعليقات: ', 'Comments: ')), String(t.com)) : null,
        h(
          'span.pt-bdcol-faces',
          t.who.map(function (w) {
            return face('pt-bdcol', w);
          })
        )
      )
    );
  }
  function bdcolCol(c) {
    var cls = 'section.pt-bdcol-col' + (c.on ? '.pt-bdcol-on' : '') + (c.quiet ? '.pt-bdcol-quiet' : '');
    return h(
      cls,
      { id: 'pt-bdcol-' + c.id, 'aria-labelledby': 'pt-bdcol-h-' + c.id },
      h(
        'header.pt-bdcol-colhead',
        h('h2', { id: 'pt-bdcol-h-' + c.id }, c.name),
        h('span.pt-bdcol-count', { 'aria-label': many(c.n, 'مهمة واحدة', 'مهمتان', 'مهام', 'task') }, String(c.n))
      ),
      h('ul.pt-bdcol-cards', c.cards.map(bdcolCard)),
      c.cards.length < c.n
        ? h('a.pt-bdcol-rest', { href: '#' }, both('عرض الكل (' + c.n + ')', 'Show all ' + c.n))
        : null,
      h('button.pt-bdcol-add', { type: 'button' }, both('+ إضافة مهمة', '+ Add a task'))
    );
  }

  /* ---------- the stages' totals first: a CRM's deals ---------- */
  var STAGES = [
    { id: 'new', name: both('جديدة', 'New'), n: 6, total: both('420 ألف ر.س', 'SAR 420K'), fill: 46 },
    { id: 'qual', name: both('مؤهَّلة', 'Qualified'), n: 5, total: both('610 آلاف ر.س', 'SAR 610K'), fill: 67, on: true },
    { id: 'prop', name: both('عرض سعر', 'Proposal'), n: 4, total: both('480 ألف ر.س', 'SAR 480K'), fill: 53 },
    { id: 'nego', name: both('تفاوض', 'Negotiation'), n: 3, total: both('330 ألف ر.س', 'SAR 330K'), fill: 36 },
    { id: 'won', name: both('رابحة', 'Won'), n: 7, total: both('905 آلاف ر.س', 'SAR 905K'), fill: 100, closed: true },
    { id: 'lost', name: both('خاسرة', 'Lost'), n: 2, total: both('140 ألف ر.س', 'SAR 140K'), fill: 15, closed: true }
  ];
  var DEALS = {
    new: [
      [
        both('شركة نماء للتجارة', 'Namaa Trading Co.'),
        both('اشتراك 40 مستخدمًا', '40-seat subscription'),
        both('85,000 ر.س', 'SAR 85,000'),
        'abdullah',
        both('31 ديسمبر', '31 Dec')
      ],
      [
        both('مجموعة الرواد الطبية', 'Alrowad Medical Group'),
        both('نظام حجز العيادات', 'Clinic booking system'),
        both('120,000 ر.س', 'SAR 120,000'),
        'noura',
        both('15 يناير', '15 Jan')
      ]
    ],
    qual: [
      [
        both('مصنع الخليج للبلاستيك', 'Gulf Plastics Factory'),
        both('ربط المستودعات الثلاثة', 'Linking the three warehouses'),
        both('160,000 ر.س', 'SAR 160,000'),
        'fahad',
        both('20 ديسمبر', '20 Dec'),
        true
      ],
      [
        both('مدارس المنارة الأهلية', 'Almanara Private Schools'),
        both('بوابة أولياء الأمور', 'Parents portal'),
        both('95,000 ر.س', 'SAR 95,000'),
        'sara',
        both('28 ديسمبر', '28 Dec')
      ]
    ],
    prop: [
      [
        both('شركة أصيل للنقل', 'Aseel Transport'),
        both('تتبّع الأسطول', 'Fleet tracking'),
        both('210,000 ر.س', 'SAR 210,000'),
        'majed',
        both('18 ديسمبر', '18 Dec')
      ],
      [
        both('مطاعم بيت الكبسة', 'Bait Alkabsa Restaurants'),
        both('نقاط البيع لـ12 فرعًا', 'Tills for 12 branches'),
        both('132,000 ر.س', 'SAR 132,000'),
        'noura',
        both('22 ديسمبر', '22 Dec'),
        true
      ]
    ],
    nego: [
      [
        both('سدير للاستثمار', 'Sudair Investment'),
        both('عقد سنوي للدعم', 'Yearly support contract'),
        both('180,000 ر.س', 'SAR 180,000'),
        'abdullah',
        both('12 ديسمبر', '12 Dec')
      ]
    ],
    won: [
      [
        both('عيادات ابتسامة', 'Ibtisama Clinics'),
        both('ربحت 2 ديسمبر', 'Won 2 Dec'),
        both('64,000 ر.س', 'SAR 64,000'),
        'sara'
      ]
    ],
    lost: [
      [
        both('شركة المدار', 'Almadar Co.'),
        both('السبب: السعر', 'Reason: price'),
        both('48,000 ر.س', 'SAR 48,000'),
        'fahad'
      ]
    ]
  };
  function bdsumCard(d, closed) {
    return h(
      'li.pt-bdsum-card',
      h('h3.pt-bdsum-co', h('a', { href: '#' }, d[0])),
      h('p.pt-bdsum-deal', d[1]),
      h('p.pt-bdsum-value', d[2]),
      closed
        ? null
        : h(
            'div.pt-bdsum-foot',
            face('pt-bdsum', d[3]),
            h('span.pt-bdsum-close', h('span.pt-bdsum-sr', both('الإغلاق المتوقع: ', 'Expected close: ')), d[4]),
            d[5] ? h('span.pt-bdsum-late', both('خطوة متأخرة', 'Step late')) : null,
            h(
              'button.pt-bdsum-move',
              {
                type: 'button',
                'aria-haspopup': 'menu',
                'aria-label': both('نقل إلى مرحلة أخرى', 'Move to another stage')
              },
              '⋯'
            )
          )
    );
  }
  function bdsumCol(s) {
    var cls = 'section.pt-bdsum-col' + (s.on ? '.pt-bdsum-on' : '') + (s.closed ? '.pt-bdsum-shut' : '');
    var deals = DEALS[s.id];
    return h(
      cls,
      { id: 'pt-bdsum-' + s.id, 'aria-labelledby': 'pt-bdsum-h-' + s.id },
      h(
        'header.pt-bdsum-colhead',
        h('h2', { id: 'pt-bdsum-h-' + s.id }, s.name, ' ', h('span.pt-bdsum-n', '(' + s.n + ')')),
        s.closed
          ? null
          : h(
              'button.pt-bdsum-plus',
              { type: 'button', 'aria-label': both('صفقة جديدة في ' + s.name.ar, 'New deal in ' + s.name.en) },
              '+'
            )
      ),
      h('p.pt-bdsum-coltotal', s.total),
      h(
        'ul.pt-bdsum-cards',
        deals.map(function (d) {
          return bdsumCard(d, s.closed);
        })
      ),
      deals.length < s.n ? h('a.pt-bdsum-rest', { href: '#' }, both('عرض الكل (' + s.n + ')', 'Show all ' + s.n)) : null
    );
  }

  /* ---------- big action tickets: a branch kitchen ---------- */
  var TICKETS = {
    new: [
      {
        no: '2318',
        how: both('سيارة · كامري بيضاء، موقف 4', 'Car · white Camry, bay 4'),
        want: both('مطلوب 7:45 م', 'Wanted 7:45 PM'),
        timer: both('ينتظر 1:40 د', 'Waiting 1:40'),
        dishes: [
          ['2', both('كبسة دجاج', 'Chicken kabsa'), both('بدون بصل', 'No onion')],
          ['1', both('سلطة جرجير', 'Rocket salad')],
          ['3', both('لبن عيران', 'Ayran')]
        ]
      },
      {
        no: '2319',
        how: both('توصيل · حي الملقا', 'Delivery · Al Malqa'),
        want: both('السائق 8:10 م', 'Driver at 8:10 PM'),
        timer: both('ينتظر 0:25 د', 'Waiting 0:25'),
        dishes: [
          ['1', both('مندي لحم نصف', 'Half lamb mandi'), both('رز زيادة', 'Extra rice')],
          ['2', both('عصير برتقال طازج', 'Fresh orange juice')]
        ]
      }
    ],
    prep: [
      {
        no: '2314',
        how: both('طاولة 7', 'Table 7'),
        want: both('في أقرب وقت', 'As soon as ready'),
        timer: both('12:30 من 15 د', '12:30 of 15 min'),
        dishes: [
          ['1', both('مضغوط دجاج', 'Chicken madhghout'), both('حار قليلًا', 'A little spicy')],
          ['2', both('شوربة عدس', 'Lentil soup')]
        ]
      },
      {
        no: '2315',
        how: both('سيارة · يوكن سوداء، موقف 1', 'Car · black Yukon, bay 1'),
        want: both('مطلوب 7:30 م', 'Wanted 7:30 PM'),
        timer: both('18:05 من 15 د', '18:05 of 15 min'),
        late: true,
        dishes: [['4', both('برجر لحم واغيو', 'Wagyu beef burger'), both('2 بدون مخلل', '2 without pickles')]]
      }
    ],
    ready: [
      {
        no: '2311',
        how: both('توصيل · حي النرجس', 'Delivery · Al Narjis'),
        want: both('السائق 7:35 م', 'Driver at 7:35 PM'),
        timer: both('جاهز منذ 3 د', 'Ready 3 min ago'),
        sent: true,
        dishes: [
          ['1', both('مقلوبة دجاج', 'Chicken maqluba')],
          ['1', both('كنافة بالقشطة', 'Kunafa with cream')]
        ]
      }
    ]
  };
  var TIXCOLS = [
    ['new', both('جديدة', 'New')],
    ['prep', both('قيد التحضير', 'Being prepared')],
    ['ready', both('جاهزة', 'Ready')]
  ];
  function bdtixKeys(col, t) {
    if (col === 'new')
      return h(
        'div.pt-bdtix-keys',
        h(
          'label.pt-bdtix-prep',
          h('span', both('وقت التحضير', 'Prep time')),
          h(
            'select',
            h('option', both('10 دقائق', '10 min')),
            h('option', { selected: '' }, both('15 دقيقة', '15 min')),
            h('option', both('20 دقيقة', '20 min')),
            h('option', both('30 دقيقة', '30 min'))
          )
        ),
        h('button.pt-bdtix-go', { type: 'button' }, both('قبول', 'Accept')),
        h('button.pt-bdtix-refuse', { type: 'button' }, both('رفض', 'Refuse'))
      );
    if (col === 'prep')
      return h('div.pt-bdtix-keys', h('button.pt-bdtix-go.pt-bdtix-wide', { type: 'button' }, both('جاهز', 'Ready')));
    return h(
      'div.pt-bdtix-keys',
      h('p.pt-bdtix-sent', both('أُرسل إشعار للعميل', 'The guest was notified')),
      h('button.pt-bdtix-done', { type: 'button' }, both('سُلِّم', 'Handed over'))
    );
  }
  function bdtixTicket(col, t) {
    var cls = 'article.pt-bdtix-ticket' + (col === 'new' ? '.pt-bdtix-fresh' : '') + (t.late ? '.pt-bdtix-over' : '');
    return h(
      'li',
      h(
        cls,
        h(
          'header.pt-bdtix-top',
          h('h3.pt-bdtix-no', h('span.pt-bdtix-sr', both('طلب ', 'Order ')), '#' + t.no),
          col === 'new' ? h('span.pt-bdtix-flag', both('جديد · لم يُقبل', 'New · not accepted')) : null,
          t.late ? h('span.pt-bdtix-flag.pt-bdtix-flag-late', both('تجاوز الوقت', 'Over time')) : null
        ),
        h('p.pt-bdtix-how', t.how),
        h('p.pt-bdtix-time', h('span', t.want), h('span.pt-bdtix-timer', { role: 'timer' }, t.timer)),
        h(
          'ul.pt-bdtix-dishes',
          t.dishes.map(function (d) {
            return h('li', h('b', d[0]), h('span', d[1]), d[2] ? h('small', both('ملاحظة: ', 'Note: '), d[2]) : null);
          })
        ),
        bdtixKeys(col, t)
      )
    );
  }

  return {
    id: 'board',
    forms: [
      {
        id: 'columns',
        name: both('أعمدة بالحالة', 'Status columns'),
        fit: both(
          'للوحة مشروع تُنقل فيها المهام من حالة إلى حالة',
          'For a project board where tasks move from one status to the next'
        ),
        layout: both(
          [
            'في الأعلى رأس المشروع: نقطة بلونه واسمه، ثم وجوه الأعضاء متداخلة وبعدها «+3»، ثم زر «مشاركة» بإطار وزر «مهمة جديدة» بلون الأساسي في النهاية.',
            'تحته صف أدوات يلتف: مبدّل العرض («لوحة»، «قائمة»، «تقويم») والمختار بخلفية، ثم رقائق التصفية («مهامي»، «تستحق هذا الأسبوع»، «الوسم»، «العروض المحفوظة»).',
            'كل عمود حالة بخلفية خفيفة: اسمه وعدد بطاقاته في رأسه، ثم البطاقات، ثم رابط «عرض الكل (5)» إن بقي غيرها، وفي آخره زر «+ إضافة مهمة» بإطار متقطع؛ عمود «تمّت» أهدأ.',
            'البطاقة: رقاقة الوسم في البداية وزر «نقل إلى» (قائمة للوحة المفاتيح واللمس) في النهاية، ثم عنوان المهمة رابطًا، ثم صف صغير: تقدّم قائمة التحقق «3/5»، تاريخ الاستحقاق (والمتأخر بلون الخطر وكلمة «متأخرة»)، عدد التعليقات، ووجوه المكلّفين في النهاية.',
            'على الجوال: شريط تبويبات للحالات بعددها تحت الأدوات، ويظهر عمود واحد هو المختار بعرض الشاشة؛ لا تمرير جانبي للصفحة.',
            'من 768px: يختفي شريط التبويبات وتصطف الأعمدة جنبًا إلى جنب بعرض أدناه 210px، وإن لم تتسع فتتمرر جانبيًا داخل حاويتها وحدها.'
          ],
          [
            'At the top the project head: a dot in its colour and its name, then the members’ overlapping faces followed by «+3», then an outlined «Share» key and a «New task» key in the primary colour at the end.',
            'Under it a wrapping tools row: the view switch («Board», «List», «Calendar») with the chosen one filled, then the filter chips («Mine», «Due this week», «Label», «Saved views»).',
            'Each status column on a light tint: its name and its card count in its head, then the cards, then a «Show all 5» link when there are others, and at its foot a dashed «+ Add a task» key; the «Done» column is quieter.',
            'The card: the label chip at the start and a «Move to» key (a menu for the keyboard and touch) at the end, then the task title as a link, then a small row: the checklist progress «3/5», the due date (an overdue one in the danger colour with the word «Overdue»), the comment count, and the assignees’ faces at the end.',
            'On a phone: a tab strip of the statuses with their counts under the tools, and one column shows, the chosen one, across the screen; the page never scrolls sideways.',
            'From 768px: the tab strip goes and the columns sit side by side at 210px or wider; when they do not fit, they scroll sideways inside their own container only.'
          ]
        ),
        tree: h(
          'main.pt-bdcol',
          h(
            'header.pt-bdcol-head',
            h(
              'h1.pt-bdcol-title',
              h('span.pt-bdcol-dot', { 'aria-hidden': 'true' }),
              both('إطلاق تطبيق نقاط الولاء', 'Loyalty points app launch')
            ),
            h(
              'div.pt-bdcol-team',
              h(
                'span.pt-bdcol-faces',
                face('pt-bdcol', 'reem'),
                face('pt-bdcol', 'fahad'),
                face('pt-bdcol', 'sara'),
                face('pt-bdcol', 'majed'),
                h(
                  'span.pt-bdcol-face.pt-bdcol-tint-neutral',
                  { role: 'img', 'aria-label': both('و3 أعضاء آخرين', 'and 3 more members') },
                  '+3'
                )
              ),
              h('button.pt-bdcol-share', { type: 'button' }, both('مشاركة', 'Share')),
              h('button.pt-bdcol-new', { type: 'button' }, both('مهمة جديدة', 'New task'))
            )
          ),
          h(
            'div.pt-bdcol-tools',
            h(
              'div.pt-bdcol-views',
              { role: 'group', 'aria-label': both('طريقة العرض', 'View') },
              h('button', { type: 'button', 'aria-pressed': 'true' }, both('لوحة', 'Board')),
              h('button', { type: 'button', 'aria-pressed': 'false' }, both('قائمة', 'List')),
              h('button', { type: 'button', 'aria-pressed': 'false' }, both('تقويم', 'Calendar'))
            ),
            h(
              'div.pt-bdcol-chips',
              { role: 'group', 'aria-label': both('تصفية', 'Filter') },
              h('button.pt-bdcol-chip', { type: 'button', 'aria-pressed': 'true' }, both('مهامي', 'Mine')),
              h(
                'button.pt-bdcol-chip',
                { type: 'button', 'aria-pressed': 'false' },
                both('تستحق هذا الأسبوع', 'Due this week')
              ),
              h('button.pt-bdcol-chip', { type: 'button', 'aria-haspopup': 'menu' }, both('الوسم ▾', 'Label ▾')),
              h(
                'button.pt-bdcol-chip',
                { type: 'button', 'aria-haspopup': 'menu' },
                both('العروض المحفوظة ▾', 'Saved views ▾')
              )
            )
          ),
          h(
            'div.pt-bdcol-tabs',
            { role: 'tablist', 'aria-label': both('الحالات', 'Statuses') },
            COLS.map(function (c) {
              return h(
                'button.pt-bdcol-tab',
                {
                  type: 'button',
                  role: 'tab',
                  'aria-selected': c.on ? 'true' : 'false',
                  'aria-controls': 'pt-bdcol-' + c.id
                },
                h('span', c.name),
                h('b', String(c.n))
              );
            })
          ),
          h('div.pt-bdcol-board', COLS.map(bdcolCol))
        ),
        css:
          '.pt-bdcol' +
          BASE +
          srCss('pt-bdcol') +
          faceCss('pt-bdcol', 28) +
          '.pt-bdcol-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-bdcol-title { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-bdcol-dot { flex: none; inline-size: 12px; block-size: 12px; border-radius: var(--radius-sm); background: var(--color-primary); }\n' +
          '.pt-bdcol-team { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-bdcol-team .pt-bdcol-faces { margin-inline-end: var(--space-1); }\n' +
          '.pt-bdcol-share, .pt-bdcol-new { min-block-size: 40px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-bdcol-share { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-bdcol-new { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-bdcol-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-bdcol-views { display: inline-flex; padding: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }\n' +
          '.pt-bdcol-views button { min-block-size: 32px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-bdcol-views [aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-bdcol-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-bdcol-chip { min-block-size: 32px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-bdcol-chip[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-bdcol-tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-bdcol-tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-block-size: 52px; padding-inline: var(--space-1); border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); line-height: 1.2; text-align: center; }\n' +
          '.pt-bdcol-tab b { font-family: var(--font-numerals); font-weight: 600; }\n' +
          '.pt-bdcol-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-bdcol-board { display: grid; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-bdcol-col { display: none; align-content: start; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }\n' +
          '.pt-bdcol-on { display: grid; }\n' +
          '.pt-bdcol-colhead { display: flex; align-items: center; gap: var(--space-2); padding-inline: var(--space-1); }\n' +
          '.pt-bdcol-colhead h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-bdcol-count { min-inline-size: 24px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border); font-family: var(--font-numerals); font-size: var(--font-size-sm); text-align: center; }\n' +
          '.pt-bdcol-cards { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-bdcol-card { display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); }\n' +
          '.pt-bdcol-cardtop { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-2); }\n' +
          '.pt-bdcol-label { white-space: nowrap; padding: 2px var(--space-2); border-radius: var(--radius-sm); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-on-surface); }\n' +
          '.pt-bdcol-label-primary { background: var(--color-primary-100); color: var(--color-primary-900); }\n' +
          '.pt-bdcol-label-secondary { background: var(--color-secondary-100); color: var(--color-secondary-900); }\n' +
          '.pt-bdcol-label-neutral { background: var(--color-neutral-200); color: var(--color-neutral-900); }\n' +
          '.pt-bdcol-label-info { background: color-mix(in srgb, var(--color-info) 16%, var(--color-surface)); }\n' +
          '.pt-bdcol-move { white-space: nowrap; min-block-size: 32px; padding-inline: var(--space-2); border: 1px solid transparent; border-radius: var(--radius-sm); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-bdcol-move::after { content: " ▾"; }\n' +
          '.pt-bdcol-name { margin: 0; font-size: var(--font-size-base); font-weight: 600; line-height: 1.4; }\n' +
          '.pt-bdcol-name a { color: inherit; text-decoration: none; }\n' +
          '.pt-bdcol-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdcol-check { display: inline-flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-bdcol-check::before { content: ""; inline-size: 12px; block-size: 12px; border: 1.5px solid currentColor; border-radius: 3px; box-sizing: border-box; }\n' +
          '.pt-bdcol-full { color: var(--color-on-surface); }\n' +
          '.pt-bdcol-full::before { background: var(--color-success); border-color: var(--color-success); }\n' +
          '.pt-bdcol-late { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-danger) 14%, var(--color-surface)); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-bdcol-com { display: inline-flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-bdcol-com::before { content: ""; inline-size: 12px; block-size: 10px; border: 1.5px solid currentColor; border-radius: 3px 3px 3px 0; box-sizing: border-box; }\n' +
          '.pt-bdcol-meta .pt-bdcol-faces { margin-inline-start: auto; }\n' +
          '.pt-bdcol-meta .pt-bdcol-face { inline-size: 24px; block-size: 24px; font-size: 11px; }\n' +
          '.pt-bdcol-rest { padding-inline: var(--space-1); font-size: var(--font-size-sm); color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-bdcol-add { min-block-size: 40px; border: 1px dashed var(--color-control-border); border-radius: var(--button-radius); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-align: start; padding-inline: var(--space-3); }\n' +
          '.pt-bdcol-quiet .pt-bdcol-card { box-shadow: none; background: color-mix(in srgb, var(--color-surface) 60%, transparent); }\n' +
          '.pt-bdcol-quiet .pt-bdcol-name { font-weight: 400; color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-bdcol { padding: var(--space-6); gap: var(--space-5); }\n  .pt-bdcol-title { font-size: var(--font-size-2xl); }\n  .pt-bdcol-tabs { display: none; }\n  .pt-bdcol-board { grid-auto-flow: column; grid-auto-columns: minmax(210px, 1fr); align-items: start; overflow-x: auto; padding-block-end: var(--space-2); }\n  .pt-bdcol-col { display: grid; }\n}'
      },
      {
        id: 'summary',
        name: both('مجاميع المراحل أولًا', 'Stage totals first'),
        fit: both(
          'لمسار صفقات تهمّ فيه قيمة كل مرحلة قبل بطاقاتها',
          'For a deal pipeline where each stage’s value matters before its cards'
        ),
        layout: both(
          [
            'في الأعلى العنوان والقيمة المفتوحة كلها وعدد الصفقات، ثم مبدّل «لوحة / قائمة» وزر «صفقة جديدة» بلون الأساسي في النهاية؛ تحته صف يلتف: حقل بحث ورقائق «صفقاتي»، «تُغلق هذا الشهر»، «المالك».',
            'ثم شريط المراحل الست (جديدة، مؤهَّلة، عرض سعر، تفاوض، رابحة، خاسرة): لكل مرحلة اسمها وعدد صفقاتها وقيمتها بالريال، وتحتها شريط رفيع طوله بنسبة قيمتها؛ «رابحة» بلون النجاح و«خاسرة» بلون محايد.',
            'على الجوال: الشريط شبكة من خانتين في كل صف (ثلاثة صفوف) تعمل مبدّلًا: لمس مرحلة يفتح صفقاتها تحته، والمختارة بإطار وخلفية خفيفة بلون الأساسي؛ تحته عمود المرحلة المختارة وحده بعرض الشاشة. لا تمرير جانبي للصفحة.',
            'بطاقة الصفقة مضغوطة: اسم الشركة رابطًا، ثم اسم الصفقة، ثم القيمة بخط عريض، ثم صف: وجه المالك، تاريخ الإغلاق المتوقع، علامة «خطوة متأخرة» بلون التنبيه حين تتأخر الخطوة التالية، وزر «⋯» للنقل إلى مرحلة أخرى في النهاية.',
            'رأس كل عمود: اسم المرحلة وعددها وزر «+» لصفقة جديدة فيها، ثم مجموعها بالريال؛ عمودا «رابحة» و«خاسرة» أهدأ: بلا خلفية وبإطار متقطع، وبطاقاتهما بلا صف المالك.',
            'من 768px: شريط المراحل صف من ست خانات، وتحته اللوحة: أعمدة المراحل الأربع المفتوحة جنبًا إلى جنب، ثم عمود أضيق في النهاية فيه «رابحة» فوق «خاسرة».'
          ],
          [
            'At the top the title with the whole open value and the deal count, then a «Board / List» switch and a «New deal» key in the primary colour at the end; under it a wrapping row: a search field and the chips «My deals», «Closing this month», «Owner».',
            'Then the strip of the six stages (new, qualified, proposal, negotiation, won, lost): each stage’s name, its deal count and its value in SAR, with a thin bar under it as long as its share of the value; «Won» in the success colour and «Lost» in a neutral one.',
            'On a phone: the strip is a grid of two cells a row (three rows) that works as a switcher: touching a stage opens its deals under it, the chosen one outlined and lightly tinted in the primary colour; under it the chosen stage’s column alone, across the screen. The page never scrolls sideways.',
            'The deal card is compact: the company name as a link, then the deal name, then the value in bold, then a row: the owner’s face, the expected close date, a «Step late» mark in the warning colour when the next step is late, and a «⋯» key to move it to another stage at the end.',
            'Each column’s head: the stage name, its count and a «+» key for a new deal in it, then its total in SAR; the «Won» and «Lost» columns are quieter: no tint and a dashed border, and their cards have no owner row.',
            'From 768px: the stage strip is a row of six cells, and under it the board: the four open stages’ columns side by side, then a narrower column at the end with «Won» above «Lost».'
          ]
        ),
        tree: h(
          'main.pt-bdsum',
          h(
            'header.pt-bdsum-head',
            h(
              'div',
              h('h1.pt-bdsum-title', both('مسار الصفقات', 'Deal pipeline')),
              h('p.pt-bdsum-sub', both('مفتوحة: 1.84 مليون ر.س · 18 صفقة', 'Open: SAR 1.84M · 18 deals'))
            ),
            h(
              'div.pt-bdsum-acts',
              h(
                'div.pt-bdsum-views',
                { role: 'group', 'aria-label': both('طريقة العرض', 'View') },
                h('button', { type: 'button', 'aria-pressed': 'true' }, both('لوحة', 'Board')),
                h('button', { type: 'button', 'aria-pressed': 'false' }, both('قائمة', 'List'))
              ),
              h('button.pt-bdsum-new', { type: 'button' }, both('صفقة جديدة', 'New deal'))
            )
          ),
          h(
            'div.pt-bdsum-tools',
            h(
              'label.pt-bdsum-search',
              h('span.pt-bdsum-sr', both('ابحث في الصفقات', 'Search the deals')),
              h('input', { type: 'search', placeholder: both('ابحث باسم الشركة أو الصفقة', 'Company or deal name') })
            ),
            h('button.pt-bdsum-chip', { type: 'button', 'aria-pressed': 'false' }, both('صفقاتي', 'My deals')),
            h(
              'button.pt-bdsum-chip',
              { type: 'button', 'aria-pressed': 'true' },
              both('تُغلق هذا الشهر', 'Closing this month')
            ),
            h('button.pt-bdsum-chip', { type: 'button', 'aria-haspopup': 'menu' }, both('المالك ▾', 'Owner ▾'))
          ),
          h(
            'ol.pt-bdsum-strip',
            { 'aria-label': both('المراحل وقيمها', 'The stages and their value') },
            STAGES.map(function (s) {
              return h(
                'li.pt-bdsum-stage.pt-bdsum-s-' + s.id,
                h(
                  'button',
                  { type: 'button', 'aria-expanded': s.on ? 'true' : 'false', 'aria-controls': 'pt-bdsum-' + s.id },
                  h('span.pt-bdsum-sname', s.name),
                  h('span.pt-bdsum-scount', many(s.n, 'صفقة واحدة', 'صفقتان', 'صفقات', 'deal')),
                  h('b.pt-bdsum-stotal', s.total),
                  h('span.pt-bdsum-bar', { 'aria-hidden': 'true' }, h('span.pt-bdsum-fill'))
                )
              );
            })
          ),
          h(
            'div.pt-bdsum-board',
            STAGES.filter(function (s) {
              return !s.closed;
            }).map(bdsumCol),
            h(
              'div.pt-bdsum-closed',
              STAGES.filter(function (s) {
                return s.closed;
              }).map(bdsumCol)
            )
          )
        ),
        css:
          '.pt-bdsum' +
          BASE +
          srCss('pt-bdsum') +
          faceCss('pt-bdsum', 24) +
          '.pt-bdsum-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-bdsum-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-bdsum-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-acts { display: flex; align-items: center; gap: var(--space-2); }\n' +
          '.pt-bdsum-views { display: inline-flex; padding: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }\n' +
          '.pt-bdsum-views button { min-block-size: 36px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-bdsum-views [aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-bdsum-new { min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-bdsum-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-bdsum-search { flex: 1 1 100%; }\n' +
          '.pt-bdsum-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-bdsum-chip { min-block-size: 32px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-bdsum-chip[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-bdsum-strip { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-bdsum-stage button { box-sizing: border-box; inline-size: 100%; block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "name" "total" "count" "bar"; align-content: start; gap: 2px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-bdsum-stage [aria-expanded="true"] { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }\n' +
          '.pt-bdsum-sname { grid-area: name; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-bdsum-scount { grid-area: count; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-stotal { grid-area: total; font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-bar { grid-area: bar; display: block; block-size: 6px; margin-block-start: var(--space-1); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }\n' +
          '.pt-bdsum-fill { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }\n' +
          '.pt-bdsum-s-new .pt-bdsum-fill { inline-size: 46%; }\n' +
          '.pt-bdsum-s-qual .pt-bdsum-fill { inline-size: 67%; }\n' +
          '.pt-bdsum-s-prop .pt-bdsum-fill { inline-size: 53%; }\n' +
          '.pt-bdsum-s-nego .pt-bdsum-fill { inline-size: 36%; }\n' +
          '.pt-bdsum-s-won .pt-bdsum-fill { inline-size: 100%; background: var(--color-success); }\n' +
          '.pt-bdsum-s-lost .pt-bdsum-fill { inline-size: 15%; background: var(--color-neutral-400); }\n' +
          '.pt-bdsum-board { display: grid; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-bdsum-closed { display: contents; }\n' +
          '.pt-bdsum-col { display: none; align-content: start; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }\n' +
          '.pt-bdsum-on { display: grid; }\n' +
          '.pt-bdsum-colhead { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-bdsum-colhead h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-bdsum-n { font-weight: 400; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-plus { flex: none; inline-size: 32px; block-size: 32px; padding: 0; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-bdsum-coltotal { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-cards { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-bdsum-card { display: grid; gap: 2px; padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }\n' +
          '.pt-bdsum-co { margin: 0; font-size: var(--font-size-base); font-weight: 700; line-height: 1.35; }\n' +
          '.pt-bdsum-co a { color: inherit; text-decoration: none; }\n' +
          '.pt-bdsum-deal { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bdsum-value { margin: 0; font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); margin-block-start: var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdsum-foot .pt-bdsum-face { font-size: 11px; }\n' +
          '.pt-bdsum-late { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-warning) 20%, var(--color-surface)); color: var(--color-on-surface); font-family: var(--font-body); font-weight: 600; }\n' +
          '.pt-bdsum-move { margin-inline-start: auto; inline-size: 32px; block-size: 28px; padding: 0; border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-bdsum-rest { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-bdsum-shut { background: none; border: 1px dashed var(--color-border); }\n' +
          '.pt-bdsum-shut .pt-bdsum-card { background: none; }\n' +
          '.pt-bdsum-shut .pt-bdsum-co { font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-bdsum { padding: var(--space-6); gap: var(--space-5); }\n  .pt-bdsum-title { font-size: var(--font-size-2xl); }\n  .pt-bdsum-search { flex: 0 1 300px; }\n  .pt-bdsum-strip { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-1); padding: var(--space-1); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }\n  .pt-bdsum-stage button { padding: var(--space-3); border-color: transparent; }\n  .pt-bdsum-stage [aria-expanded="true"] { border-color: transparent; box-shadow: none; background: var(--color-surface); }\n  .pt-bdsum-stotal { font-size: var(--font-size-lg); }\n  .pt-bdsum-board { grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(0, 0.8fr); align-items: start; }\n  .pt-bdsum-col { display: grid; }\n  .pt-bdsum-closed { display: grid; gap: var(--space-3); }\n}'
      },
      {
        id: 'tickets',
        name: both('تذاكر للتنفيذ', 'Action tickets'),
        fit: both(
          'للوحة طلبات فرع أو مطبخ تُقبل فيها الطلبات وتُجهَّز',
          'For a branch or kitchen orders board where orders are accepted and prepared'
        ),
        layout: both(
          [
            'في الأعلى اسم الفرع وحالته بكلمة ونقطة («يستقبل الطلبات»)، وفي النهاية رابط «توفّر الأصناف» وزر «إيقاف الطلبات مؤقتًا» بإطار؛ تحته شريط تنبيه بلون التنبيه يبقى ما دام طلب جديد لم يُقبل، ومعه الصوت.',
            'ثلاثة أعمدة ثابتة بترتيب العمل: «جديدة»، «قيد التحضير»، «جاهزة»، في رأس كل منها اسمه وعدد طلباته.',
            'التذكرة بطاقة كبيرة: رقم الطلب بخط كبير، ثم طريقة الاستلام (طاولة، سيارة بلونها وموقفها، توصيل بالحي)، ثم الوقت المطلوب والعدّاد في النهاية، ثم الأطباق: الكمية في مربع داكن ثم اسم الطبق بخط كبير، وتحت كل طبق ملاحظته بخلفية التنبيه.',
            'التذكرة الجديدة بإطار عريض بلون الأساسي وكلمة «جديد · لم يُقبل»؛ في آخرها قائمة «وقت التحضير» وزر «قبول» بلون الأساسي وزر «رفض» بإطار (يسأل عن السبب).',
            'في «قيد التحضير» زر «جاهز» عريض يرسل للعميل إشعارًا، والمتأخرة بإطار بلون الخطر وكلمة «تجاوز الوقت»؛ في «جاهزة» سطر «أُرسل إشعار للعميل» وزر «سُلِّم».',
            'على الجوال: الأعمدة أقسام فوق بعضها، الجديدة أولًا. من 768px: الأعمدة الثلاثة جنبًا إلى جنب بعرض متساوٍ.'
          ],
          [
            'At the top the branch name and its state in a word and a dot («Taking orders»), and at the end an «Item availability» link and an outlined «Pause orders» key; under it an alert bar in the warning colour that stays, with the sound, while a new order is not accepted.',
            'Three fixed columns in working order: «New», «Being prepared», «Ready», each with its name and its order count in its head.',
            'A ticket is a big card: the order number in large type, then how it is received (a table, a car with its colour and bay, a delivery with its district), then the time wanted and the timer at the end, then the dishes: the quantity in a dark square, then the dish name in large type, and each dish’s note under it on the warning tint.',
            'A new ticket has a thick border in the primary colour and the words «New · not accepted»; at its foot a «Prep time» list, an «Accept» key in the primary colour and an outlined «Refuse» key (which asks for the reason).',
            'In «Being prepared» a wide «Ready» key that notifies the guest, and a late ticket has a border in the danger colour and the words «Over time»; in «Ready» a «The guest was notified» line and a «Handed over» key.',
            'On a phone: the columns are sections one under the other, new first. From 768px: the three columns side by side at equal widths.'
          ]
        ),
        tree: h(
          'main.pt-bdtix',
          h(
            'header.pt-bdtix-head',
            h(
              'div',
              h('h1.pt-bdtix-title', both('طلبات فرع العليا', 'Olaya branch orders')),
              h('p.pt-bdtix-state', both('يستقبل الطلبات', 'Taking orders'))
            ),
            h(
              'div.pt-bdtix-acts',
              h('a.pt-bdtix-items', { href: '#' }, both('توفّر الأصناف', 'Item availability')),
              h('button.pt-bdtix-pause', { type: 'button' }, both('إيقاف الطلبات مؤقتًا', 'Pause orders'))
            )
          ),
          h(
            'p.pt-bdtix-alert',
            { role: 'alert' },
            h('b', both('طلبان جديدان ينتظران القبول', 'Two new orders are waiting to be accepted')),
            h('span', both('يرنّ التنبيه حتى يُقبل الطلب', 'The alert rings until an order is accepted'))
          ),
          h(
            'div.pt-bdtix-board',
            TIXCOLS.map(function (c) {
              var list = TICKETS[c[0]];
              return h(
                'section.pt-bdtix-col.pt-bdtix-col-' + c[0],
                { 'aria-labelledby': 'pt-bdtix-h-' + c[0] },
                h(
                  'header.pt-bdtix-colhead',
                  h('h2', { id: 'pt-bdtix-h-' + c[0] }, c[1]),
                  h(
                    'span.pt-bdtix-count',
                    { 'aria-label': many(list.length, 'طلب واحد', 'طلبان', 'طلبات', 'order') },
                    String(list.length)
                  )
                ),
                h(
                  'ul.pt-bdtix-list',
                  list.map(function (t) {
                    return bdtixTicket(c[0], t);
                  })
                )
              );
            })
          )
        ),
        css:
          '.pt-bdtix' +
          BASE +
          srCss('pt-bdtix') +
          '.pt-bdtix-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-bdtix-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-bdtix-state { margin: 0; display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-bdtix-state::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-success); }\n' +
          '.pt-bdtix-acts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }\n' +
          '.pt-bdtix-items { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-bdtix-pause { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-bdtix-alert { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); border-inline-start: 4px solid var(--color-warning); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-surface)); }\n' +
          '.pt-bdtix-alert span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bdtix-board { display: grid; gap: var(--space-5); }\n' +
          '.pt-bdtix-col { display: grid; align-content: start; gap: var(--space-3); }\n' +
          '.pt-bdtix-colhead { display: flex; align-items: center; gap: var(--space-2); padding-block-end: var(--space-2); border-block-end: 2px solid var(--color-border); }\n' +
          '.pt-bdtix-col-new .pt-bdtix-colhead { border-block-end-color: var(--color-primary); }\n' +
          '.pt-bdtix-col-ready .pt-bdtix-colhead { border-block-end-color: var(--color-success); }\n' +
          '.pt-bdtix-colhead h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-bdtix-count { min-inline-size: 28px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-surface); font-family: var(--font-numerals); font-weight: 700; text-align: center; }\n' +
          '.pt-bdtix-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-bdtix-ticket { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }\n' +
          '.pt-bdtix-fresh { border: 2px solid var(--color-primary); background: color-mix(in srgb, var(--color-primary) 5%, var(--color-surface)); box-shadow: var(--shadow-md); }\n' +
          '.pt-bdtix-over { border: 2px solid var(--color-danger); }\n' +
          '.pt-bdtix-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-bdtix-no { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-2xl); line-height: 1.1; }\n' +
          '.pt-bdtix-flag { padding: 2px var(--space-2); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-bdtix-flag-late { background: var(--color-danger); color: var(--color-surface); }\n' +
          '.pt-bdtix-how { margin: 0; font-weight: 600; }\n' +
          '.pt-bdtix-time { margin: 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-bdtix-timer { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-bdtix-over .pt-bdtix-timer { background: color-mix(in srgb, var(--color-danger) 16%, var(--color-surface)); }\n' +
          '.pt-bdtix-dishes { list-style: none; margin: 0; padding: var(--space-2) 0; display: grid; gap: var(--space-2); border-block: 1px solid var(--color-border); }\n' +
          '.pt-bdtix-dishes li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px var(--space-2); align-items: center; font-size: var(--font-size-lg); }\n' +
          '.pt-bdtix-dishes b { display: inline-grid; place-items: center; min-inline-size: 32px; block-size: 32px; border-radius: var(--radius-sm); background: var(--color-on-surface); color: var(--color-surface); font-family: var(--font-numerals); font-size: var(--font-size-base); }\n' +
          '.pt-bdtix-dishes small { grid-column: 2; justify-self: start; padding: 0 var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-warning) 20%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-bdtix-keys { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--space-2); }\n' +
          '.pt-bdtix-prep { flex: 1 1 100%; display: grid; gap: 2px; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bdtix-prep select { min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-family: var(--font-numerals); }\n' +
          '.pt-bdtix-go, .pt-bdtix-refuse, .pt-bdtix-done { flex: 1; min-block-size: 48px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
          '.pt-bdtix-go { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-bdtix-refuse { flex: 0 1 auto; border: 1px solid var(--color-danger); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-bdtix-wide { flex: 1 1 100%; }\n' +
          '.pt-bdtix-done { flex: 0 1 auto; border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-bdtix-sent { flex: 1; margin: 0; align-self: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bdtix-sent::before { content: "✓ "; color: var(--color-success); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-bdtix { padding: var(--space-6); gap: var(--space-5); }\n  .pt-bdtix-title { font-size: var(--font-size-2xl); }\n  .pt-bdtix-board { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); align-items: start; }\n  .pt-bdtix-col { padding: var(--space-3); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }\n}'
      }
    ]
  };
});
